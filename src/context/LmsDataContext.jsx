import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { lmsService } from '../services/lmsService';
import { resetDatabase } from '../services/storageService';
import { useAuth } from './AuthContext';

const LmsDataContext = createContext(null);

export function LmsDataProvider({ children }) {
  const { user, refreshCurrentUser } = useAuth();
  const [data, setData] = useState({
    users: [],
    courses: [],
    chapters: [],
    lectures: [],
    enrollments: [],
    ratings: [],
    assignments: [],
    submissions: [],
    quizzes: [],
    quizAttempts: [],
    activities: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshData = useCallback(async () => {
    try {
      setError('');
      const snapshot = await lmsService.getSnapshot();
      setData(snapshot);
    } catch (err) {
      setError(err.message || 'Failed to load LMS data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Wrapped CRUD actions that synchronize React state with localStorage persistence
  const createUser = useCallback(
    async (payload) => {
      const created = await lmsService.createUser(payload, user);
      await refreshData();
      return created;
    },
    [user, refreshData]
  );

  const updateUser = useCallback(
    async (userId, updates) => {
      const updated = await lmsService.updateUser(userId, updates, user);
      await refreshData();
      refreshCurrentUser();
      return updated;
    },
    [user, refreshData, refreshCurrentUser]
  );

  const deleteUser = useCallback(
    async (userId) => {
      await lmsService.deleteUser(userId, user);
      await refreshData();
    },
    [user, refreshData]
  );

  const createCourse = useCallback(
    async (payload) => {
      const created = await lmsService.createCourse(payload, user);
      await refreshData();
      return created;
    },
    [user, refreshData]
  );

  const updateCourse = useCallback(
    async (courseId, updates) => {
      const updated = await lmsService.updateCourse(courseId, updates, user);
      await refreshData();
      return updated;
    },
    [user, refreshData]
  );

  const deleteCourse = useCallback(
    async (courseId) => {
      await lmsService.deleteCourse(courseId, user);
      await refreshData();
    },
    [user, refreshData]
  );

  const saveChapter = useCallback(
    async (payload) => {
      const saved = await lmsService.saveChapter(payload, user);
      await refreshData();
      return saved;
    },
    [user, refreshData]
  );

  const deleteChapter = useCallback(
    async (chapterId) => {
      await lmsService.deleteChapter(chapterId);
      await refreshData();
    },
    [refreshData]
  );

  const saveLecture = useCallback(
    async (payload) => {
      const saved = await lmsService.saveLecture(payload, user);
      await refreshData();
      return saved;
    },
    [user, refreshData]
  );

  const deleteLecture = useCallback(
    async (lectureId) => {
      await lmsService.deleteLecture(lectureId);
      await refreshData();
    },
    [refreshData]
  );

  const enrollInCourse = useCallback(
    async (courseId) => {
      if (!user) throw new Error('Please sign in to enroll.');
      const enr = await lmsService.enrollStudent(user.id, courseId, user);
      await refreshData();
      return enr;
    },
    [user, refreshData]
  );

  const toggleLectureComplete = useCallback(
    async (courseId, lectureId) => {
      if (!user) throw new Error('Please sign in.');
      const enr = await lmsService.toggleLectureCompletion(user.id, courseId, lectureId);
      await refreshData();
      return enr;
    },
    [user, refreshData]
  );

  const createAssignment = useCallback(
    async (payload) => {
      const created = await lmsService.createAssignment(payload, user);
      await refreshData();
      return created;
    },
    [user, refreshData]
  );

  const submitAssignment = useCallback(
    async (payload) => {
      const created = await lmsService.submitAssignment({ ...payload, studentId: user.id }, user);
      await refreshData();
      return created;
    },
    [user, refreshData]
  );

  const gradeSubmission = useCallback(
    async (submissionId, payload) => {
      const updated = await lmsService.gradeSubmission(submissionId, payload, user);
      await refreshData();
      return updated;
    },
    [user, refreshData]
  );

  const createQuiz = useCallback(
    async (payload) => {
      const created = await lmsService.createQuiz(payload, user);
      await refreshData();
      return created;
    },
    [user, refreshData]
  );

  const submitQuizAttempt = useCallback(
    async (quizId, answers) => {
      const attempt = await lmsService.submitQuizAttempt(
        { quizId, studentId: user.id, answers },
        user
      );
      await refreshData();
      return attempt;
    },
    [user, refreshData]
  );

  const submitRating = useCallback(
    async (courseId, score, review) => {
      const rating = await lmsService.submitRating(
        { courseId, studentId: user.id, score, review },
        user
      );
      await refreshData();
      return rating;
    },
    [user, refreshData]
  );

  const resetDemoData = useCallback(async () => {
    resetDatabase();
    await refreshData();
  }, [refreshData]);

  return (
    <LmsDataContext.Provider
      value={{
        ...data,
        loading,
        error,
        refreshData,
        createUser,
        updateUser,
        deleteUser,
        createCourse,
        updateCourse,
        deleteCourse,
        saveChapter,
        deleteChapter,
        saveLecture,
        deleteLecture,
        enrollInCourse,
        toggleLectureComplete,
        createAssignment,
        submitAssignment,
        gradeSubmission,
        createQuiz,
        submitQuizAttempt,
        submitRating,
        resetDemoData,
      }}
    >
      {children}
    </LmsDataContext.Provider>
  );
}

export function useLmsData() {
  const ctx = useContext(LmsDataContext);
  if (!ctx) throw new Error('useLmsData must be used within LmsDataProvider');
  return ctx;
}
