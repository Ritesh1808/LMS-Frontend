import { apiClient, AUTH_STORAGE_KEY, USE_MOCK_API } from './apiClient';
import { loadDatabase, saveDatabase, generateId } from './storageService';
import { gradeQuizAttempt } from '../utils/lmsCalculations';

const simulateDelay = (ms = 40) => new Promise((resolve) => setTimeout(resolve, ms));

function appendActivity(db, actor, action, target) {
  const now = new Date();
  const timestamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 5)}`;
  db.activities.unshift({
    id: generateId('act'),
    actorName: actor?.name || 'System',
    actorRole: actor?.role || 'ADMIN',
    action,
    target,
    timestamp,
  });
  db.activities = db.activities.slice(0, 25);
}

/**
 * Auth API (Mock localStorage auth clearly separated from future Spring Boot /auth endpoints)
 */
export const authService = {
  async login({ email, password }) {
    if (!USE_MOCK_API) {
      return apiClient.post('/auth/login', { email, password });
    }
    await simulateDelay();
    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.');
    }
    if (user.status !== 'ACTIVE') {
      throw new Error('This account is deactivated. Contact the CDAC Administrator.');
    }
    const { password: _pwd, ...safeUser } = user;
    const session = {
      token: `mock-jwt-${user.role.toLowerCase()}-${Date.now()}`,
      user: safeUser,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    return session;
  },

  async registerStudent({ name, email, password, batch, rollNumber, phone }) {
    if (!USE_MOCK_API) {
      return apiClient.post('/auth/register', { name, email, password, batch, rollNumber, phone });
    }
    await simulateDelay();
    const db = loadDatabase();
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      id: generateId('usr-stu'),
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'STUDENT',
      status: 'ACTIVE',
      batch: batch?.trim() || 'PG-DAC Sept 2026',
      rollNumber: rollNumber?.trim() || `CDAC-DAC-${Math.floor(10000 + Math.random() * 89999)}`,
      phone: phone?.trim() || '',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    db.users.push(newUser);
    appendActivity(db, newUser, 'Registered account', newUser.batch);
    saveDatabase(db);
    const { password: _pwd, ...safeUser } = newUser;
    const session = {
      token: `mock-jwt-student-${Date.now()}`,
      user: safeUser,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    return session;
  },

  async requestPasswordReset(email) {
    if (!USE_MOCK_API) {
      return apiClient.post('/auth/forgot-password', { email });
    }
    await simulateDelay();
    const db = loadDatabase();
    const exists = db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!exists) {
      throw new Error('No user account found with that email address.');
    }
    return {
      sent: true,
      message: `Password recovery link prepared for ${email.trim()}.`,
    };
  },

  getStoredSession() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session?.user?.id) return null;
      const db = loadDatabase();
      const latestUser = db.users.find((u) => u.id === session.user.id);
      if (!latestUser || latestUser.status !== 'ACTIVE') return null;
      const { password: _pwd, ...safeUser } = latestUser;
      return { ...session, user: safeUser };
    } catch {
      return null;
    }
  },

  logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  },
};

/**
 * Centralized LMS Domain Service (Users, Courses, Chapters, Lectures, Enrollments,
 * Assignments, Submissions, Quizzes, Ratings, Profile).
 */
export const lmsService = {
  async getSnapshot() {
    if (!USE_MOCK_API) {
      return apiClient.get('/lms/bootstrap');
    }
    await simulateDelay(25);
    const db = loadDatabase();
    return {
      ...db,
      users: db.users.map(({ password: _pwd, ...safe }) => safe),
    };
  },

  // --- Users (Admin CRUD & Profile) ---
  async createUser(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/users', payload);
    await simulateDelay();
    const db = loadDatabase();
    const email = payload.email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      throw new Error('Email is already registered.');
    }
    const created = {
      id: generateId('usr'),
      name: payload.name.trim(),
      email,
      password: payload.password || 'password123',
      role: payload.role,
      status: payload.status || 'ACTIVE',
      department: payload.department?.trim() || '',
      batch: payload.batch?.trim() || '',
      rollNumber: payload.rollNumber?.trim() || '',
      specialization: payload.specialization?.trim() || '',
      phone: payload.phone?.trim() || '',
      joinedAt: new Date().toISOString().slice(0, 10),
    };
    db.users.push(created);
    appendActivity(db, actor, `Added ${created.role.toLowerCase()} account`, created.name);
    saveDatabase(db);
    return created;
  },

  async updateUser(userId, updates, actor) {
    if (!USE_MOCK_API) return apiClient.put(`/users/${userId}`, updates);
    await simulateDelay();
    const db = loadDatabase();
    const idx = db.users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found.');
    const email = updates.email ? updates.email.trim().toLowerCase() : db.users[idx].email;
    if (db.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) {
      throw new Error('Another user already uses this email.');
    }
    db.users[idx] = {
      ...db.users[idx],
      ...updates,
      email,
    };
    appendActivity(db, actor, 'Updated user profile', db.users[idx].name);
    saveDatabase(db);

    // Sync active session if user edited self
    const current = authService.getStoredSession();
    if (current?.user?.id === userId) {
      const { password: _pwd, ...safeUser } = db.users[idx];
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...current, user: safeUser }));
    }
    return db.users[idx];
  },

  async deleteUser(userId, actor) {
    if (!USE_MOCK_API) return apiClient.delete(`/users/${userId}`);
    await simulateDelay();
    const db = loadDatabase();
    const target = db.users.find((u) => u.id === userId);
    if (!target) throw new Error('User not found.');
    db.users = db.users.filter((u) => u.id !== userId);
    db.enrollments = db.enrollments.filter((e) => e.studentId !== userId);
    db.submissions = db.submissions.filter((s) => s.studentId !== userId);
    db.quizAttempts = db.quizAttempts.filter((q) => q.studentId !== userId);
    db.ratings = db.ratings.filter((r) => r.studentId !== userId);
    appendActivity(db, actor, 'Removed user account', target.name);
    saveDatabase(db);
    return { deleted: true };
  },

  // --- Courses ---
  async createCourse(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/courses', payload);
    await simulateDelay();
    const db = loadDatabase();
    const course = {
      id: generateId('crs'),
      educatorId: payload.educatorId || actor.id,
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      thumbnail: payload.thumbnail,
      price: Number(payload.price) || 0,
      discount: Number(payload.discount) || 0,
      isPublished: Boolean(payload.isPublished),
      level: payload.level || 'Intermediate',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    db.courses.unshift(course);
    appendActivity(db, actor, 'Created course', course.title);
    saveDatabase(db);
    return course;
  },

  async updateCourse(courseId, updates, actor) {
    if (!USE_MOCK_API) return apiClient.put(`/courses/${courseId}`, updates);
    await simulateDelay();
    const db = loadDatabase();
    const idx = db.courses.findIndex((c) => c.id === courseId);
    if (idx === -1) throw new Error('Course not found.');
    db.courses[idx] = { ...db.courses[idx], ...updates };
    appendActivity(db, actor, 'Updated course', db.courses[idx].title);
    saveDatabase(db);
    return db.courses[idx];
  },

  async deleteCourse(courseId, actor) {
    if (!USE_MOCK_API) return apiClient.delete(`/courses/${courseId}`);
    await simulateDelay();
    const db = loadDatabase();
    const target = db.courses.find((c) => c.id === courseId);
    db.courses = db.courses.filter((c) => c.id !== courseId);
    db.chapters = db.chapters.filter((ch) => ch.courseId !== courseId);
    db.lectures = db.lectures.filter((lec) => lec.courseId !== courseId);
    db.enrollments = db.enrollments.filter((enr) => enr.courseId !== courseId);
    db.ratings = db.ratings.filter((rat) => rat.courseId !== courseId);
    db.assignments = db.assignments.filter((asg) => asg.courseId !== courseId);
    db.quizzes = db.quizzes.filter((qz) => qz.courseId !== courseId);
    if (target) {
      appendActivity(db, actor, 'Deleted course', target.title);
    }
    saveDatabase(db);
    return { deleted: true };
  },

  // --- Chapters ---
  async saveChapter(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/chapters', payload);
    await simulateDelay();
    const db = loadDatabase();
    if (payload.id) {
      const idx = db.chapters.findIndex((c) => c.id === payload.id);
      if (idx === -1) throw new Error('Chapter not found.');
      db.chapters[idx] = { ...db.chapters[idx], title: payload.title.trim() };
      saveDatabase(db);
      return db.chapters[idx];
    }
    const existingCount = db.chapters.filter((c) => c.courseId === payload.courseId).length;
    const chapter = {
      id: generateId('chp'),
      courseId: payload.courseId,
      title: payload.title.trim(),
      orderIndex: existingCount + 1,
    };
    db.chapters.push(chapter);
    appendActivity(db, actor, 'Added chapter', chapter.title);
    saveDatabase(db);
    return chapter;
  },

  async deleteChapter(chapterId) {
    if (!USE_MOCK_API) return apiClient.delete(`/chapters/${chapterId}`);
    await simulateDelay();
    const db = loadDatabase();
    db.chapters = db.chapters.filter((c) => c.id !== chapterId);
    db.lectures = db.lectures.filter((l) => l.chapterId !== chapterId);
    saveDatabase(db);
    return { deleted: true };
  },

  // --- Lectures ---
  async saveLecture(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/lectures', payload);
    await simulateDelay();
    const db = loadDatabase();
    if (payload.id) {
      const idx = db.lectures.findIndex((l) => l.id === payload.id);
      if (idx === -1) throw new Error('Lecture not found.');
      db.lectures[idx] = {
        ...db.lectures[idx],
        title: payload.title.trim(),
        durationMinutes: Number(payload.durationMinutes) || 15,
        videoUrl: payload.videoUrl.trim() || 'demo://lecture-stream',
        isPreview: Boolean(payload.isPreview),
        summary: payload.summary?.trim() || '',
      };
      saveDatabase(db);
      return db.lectures[idx];
    }
    const count = db.lectures.filter((l) => l.chapterId === payload.chapterId).length;
    const lecture = {
      id: generateId('lec'),
      chapterId: payload.chapterId,
      courseId: payload.courseId,
      title: payload.title.trim(),
      durationMinutes: Number(payload.durationMinutes) || 15,
      videoUrl: payload.videoUrl.trim() || 'demo://lecture-stream',
      isPreview: Boolean(payload.isPreview),
      summary: payload.summary?.trim() || '',
      orderIndex: count + 1,
    };
    db.lectures.push(lecture);
    appendActivity(db, actor, 'Added lecture', lecture.title);
    saveDatabase(db);
    return lecture;
  },

  async deleteLecture(lectureId) {
    if (!USE_MOCK_API) return apiClient.delete(`/lectures/${lectureId}`);
    await simulateDelay();
    const db = loadDatabase();
    db.lectures = db.lectures.filter((l) => l.id !== lectureId);
    db.enrollments = db.enrollments.map((e) => ({
      ...e,
      completedLectureIds: e.completedLectureIds.filter((id) => id !== lectureId),
    }));
    saveDatabase(db);
    return { deleted: true };
  },

  // --- Enrollments & Progress ---
  async enrollStudent(studentId, courseId, actor) {
    if (!USE_MOCK_API) return apiClient.post('/enrollments', { studentId, courseId });
    await simulateDelay();
    const db = loadDatabase();
    const existing = db.enrollments.find((e) => e.studentId === studentId && e.courseId === courseId);
    if (existing) return existing;
    const course = db.courses.find((c) => c.id === courseId);
    const enrollment = {
      id: generateId('enr'),
      studentId,
      courseId,
      enrolledAt: new Date().toISOString().slice(0, 10),
      completedLectureIds: [],
    };
    db.enrollments.push(enrollment);
    appendActivity(db, actor, 'Enrolled in course', course?.title || courseId);
    saveDatabase(db);
    return enrollment;
  },

  async toggleLectureCompletion(studentId, courseId, lectureId) {
    if (!USE_MOCK_API) {
      return apiClient.post(`/enrollments/${courseId}/lectures/${lectureId}/toggle`);
    }
    await simulateDelay(20);
    const db = loadDatabase();
    const idx = db.enrollments.findIndex((e) => e.studentId === studentId && e.courseId === courseId);
    if (idx === -1) throw new Error('Enrollment record not found.');
    const current = db.enrollments[idx].completedLectureIds || [];
    const exists = current.includes(lectureId);
    db.enrollments[idx].completedLectureIds = exists
      ? current.filter((id) => id !== lectureId)
      : [...current, lectureId];
    saveDatabase(db);
    return db.enrollments[idx];
  },

  // --- Assignments & Submissions ---
  async createAssignment(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/assignments', payload);
    await simulateDelay();
    const db = loadDatabase();
    const assignment = {
      id: generateId('asg'),
      courseId: payload.courseId,
      educatorId: actor.id,
      title: payload.title.trim(),
      description: payload.description.trim(),
      dueDate: payload.dueDate,
      maxMarks: Number(payload.maxMarks) || 100,
    };
    db.assignments.unshift(assignment);
    appendActivity(db, actor, 'Published assignment', assignment.title);
    saveDatabase(db);
    return assignment;
  },

  async submitAssignment({ assignmentId, studentId, fileName, notes }, actor) {
    if (!USE_MOCK_API) {
      return apiClient.post(`/assignments/${assignmentId}/submissions`, { fileName, notes });
    }
    await simulateDelay();
    const db = loadDatabase();
    const existingIdx = db.submissions.findIndex(
      (s) => s.assignmentId === assignmentId && s.studentId === studentId
    );
    const assignment = db.assignments.find((a) => a.id === assignmentId);
    const record = {
      id: existingIdx >= 0 ? db.submissions[existingIdx].id : generateId('sub'),
      assignmentId,
      studentId,
      fileName: fileName.trim(),
      notes: notes?.trim() || '',
      submittedAt: new Date().toISOString().slice(0, 10),
      status: 'SUBMITTED',
      marks: null,
      feedback: '',
    };
    if (existingIdx >= 0) {
      db.submissions[existingIdx] = record;
    } else {
      db.submissions.unshift(record);
    }
    appendActivity(db, actor, 'Submitted assignment', assignment?.title || assignmentId);
    saveDatabase(db);
    return record;
  },

  async gradeSubmission(submissionId, { marks, feedback }, actor) {
    if (!USE_MOCK_API) {
      return apiClient.put(`/submissions/${submissionId}/grade`, { marks, feedback });
    }
    await simulateDelay();
    const db = loadDatabase();
    const idx = db.submissions.findIndex((s) => s.id === submissionId);
    if (idx === -1) throw new Error('Submission not found.');
    db.submissions[idx] = {
      ...db.submissions[idx],
      status: 'GRADED',
      marks: Number(marks),
      feedback: feedback?.trim() || '',
    };
    const student = db.users.find((u) => u.id === db.submissions[idx].studentId);
    appendActivity(
      db,
      actor,
      'Graded submission',
      `${student?.name || 'Student'} · ${marks} marks`
    );
    saveDatabase(db);
    return db.submissions[idx];
  },

  // --- Quizzes ---
  async createQuiz(payload, actor) {
    if (!USE_MOCK_API) return apiClient.post('/quizzes', payload);
    await simulateDelay();
    const db = loadDatabase();
    const quiz = {
      id: generateId('qz'),
      courseId: payload.courseId,
      educatorId: actor.id,
      title: payload.title.trim(),
      durationMinutes: Number(payload.durationMinutes) || 15,
      questions: payload.questions,
    };
    db.quizzes.unshift(quiz);
    appendActivity(db, actor, 'Created quiz', quiz.title);
    saveDatabase(db);
    return quiz;
  },

  async submitQuizAttempt({ quizId, studentId, answers }, actor) {
    if (!USE_MOCK_API) return apiClient.post(`/quizzes/${quizId}/attempts`, { answers });
    await simulateDelay();
    const db = loadDatabase();
    const quiz = db.quizzes.find((q) => q.id === quizId);
    if (!quiz) throw new Error('Quiz not found.');
    const graded = gradeQuizAttempt(quiz.questions, answers);
    const attempt = {
      id: generateId('qa'),
      quizId,
      studentId,
      answers,
      ...graded,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    db.quizAttempts.unshift(attempt);
    appendActivity(db, actor, 'Completed quiz', `${quiz.title} (${graded.score}/${graded.totalQuestions})`);
    saveDatabase(db);
    return attempt;
  },

  // --- Ratings ---
  async submitRating({ courseId, studentId, score, review }, actor) {
    if (!USE_MOCK_API) return apiClient.post(`/courses/${courseId}/ratings`, { score, review });
    await simulateDelay();
    const db = loadDatabase();
    const existingIdx = db.ratings.findIndex(
      (r) => r.courseId === courseId && r.studentId === studentId
    );
    const course = db.courses.find((c) => c.id === courseId);
    const rating = {
      id: existingIdx >= 0 ? db.ratings[existingIdx].id : generateId('rat'),
      courseId,
      studentId,
      score: Number(score),
      review: review.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    if (existingIdx >= 0) {
      db.ratings[existingIdx] = rating;
    } else {
      db.ratings.unshift(rating);
    }
    appendActivity(db, actor, 'Rated course', `${course?.title || courseId} (${score}/5)`);
    saveDatabase(db);
    return rating;
  },
};
