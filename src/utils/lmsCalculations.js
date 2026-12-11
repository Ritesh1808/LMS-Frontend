/**
 * Pure domain calculation, validation, and filtering helpers for the CDAC LMS.
 * Decoupled from React UI so all rules can be unit-tested deterministically.
 */

export function calculateDiscountedPrice(price, discountPercent = 0) {
  const numericPrice = Math.max(0, Number(price) || 0);
  const clampedDiscount = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  return Math.round(numericPrice * (1 - clampedDiscount / 100));
}

export function calculateCourseProgress(courseLectures = [], completedLectureIds = []) {
  if (!Array.isArray(courseLectures) || courseLectures.length === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedSet = new Set(completedLectureIds || []);
  const completedCount = courseLectures.filter((lec) => completedSet.has(lec.id)).length;
  const totalCount = courseLectures.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function calculateOverallStudentProgress(enrollments = [], lectures = []) {
  if (!Array.isArray(enrollments) || enrollments.length === 0) {
    return { totalCompletedLectures: 0, totalEnrolledLectures: 0, averagePercentage: 0 };
  }

  let totalCompletedLectures = 0;
  let totalEnrolledLectures = 0;
  let sumPercentage = 0;

  for (const enrollment of enrollments) {
    const courseLectures = lectures.filter((lec) => lec.courseId === enrollment.courseId);
    const { completedCount, totalCount, percentage } = calculateCourseProgress(
      courseLectures,
      enrollment.completedLectureIds
    );
    totalCompletedLectures += completedCount;
    totalEnrolledLectures += totalCount;
    sumPercentage += percentage;
  }

  return {
    totalCompletedLectures,
    totalEnrolledLectures,
    averagePercentage: Math.round(sumPercentage / enrollments.length),
  };
}

export function calculateAverageRating(ratings = []) {
  if (!Array.isArray(ratings) || ratings.length === 0) {
    return { average: 0, count: 0 };
  }
  const sum = ratings.reduce((acc, item) => acc + (Number(item.score) || 0), 0);
  return {
    average: Number((sum / ratings.length).toFixed(1)),
    count: ratings.length,
  };
}

export function gradeQuizAttempt(questions = [], selectedAnswers = {}) {
  if (!Array.isArray(questions) || questions.length === 0) {
    return { score: 0, totalQuestions: 0, percentage: 0, passed: false };
  }

  let score = 0;
  for (const question of questions) {
    if (selectedAnswers[question.id] === question.correctIndex) {
      score += 1;
    }
  }
  const totalQuestions = questions.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  return {
    score,
    totalQuestions,
    percentage,
    passed: percentage >= 60,
  };
}

export function filterCourses(courses = [], { search = '', category = 'ALL', publishedOnly = false } = {}) {
  const query = search.trim().toLowerCase();
  return courses.filter((course) => {
    if (publishedOnly && !course.isPublished) return false;
    if (category && category !== 'ALL' && course.category !== category) return false;
    if (query) {
      const haystack = `${course.title} ${course.description} ${course.category} ${course.educatorName || ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function filterUsers(users = [], { search = '', role = 'ALL', status = 'ALL' } = {}) {
  const query = search.trim().toLowerCase();
  return users.filter((user) => {
    if (role && role !== 'ALL' && user.role !== role) return false;
    if (status && status !== 'ALL' && user.status !== status) return false;
    if (query) {
      const haystack = `${user.name} ${user.email} ${user.department || ''} ${user.batch || ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function formatDuration(minutes) {
  const total = Math.max(0, Math.round(Number(minutes) || 0));
  if (total < 60) return `${total}m`;
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
}

export function formatCurrencyINR(amount) {
  const val = Math.max(0, Number(amount) || 0);
  if (val === 0) return 'Free';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(val);
}

export function validateCourseForm(data) {
  const errors = {};
  if (!data.title || data.title.trim().length < 4) {
    errors.title = 'Course title must be at least 4 characters.';
  }
  if (!data.description || data.description.trim().length < 15) {
    errors.description = 'Description must be at least 15 characters.';
  }
  if (!data.category || !data.category.trim()) {
    errors.category = 'Select a course category.';
  }
  const price = Number(data.price);
  if (Number.isNaN(price) || price < 0) {
    errors.price = 'Price must be 0 or greater.';
  }
  const discount = Number(data.discount);
  if (Number.isNaN(discount) || discount < 0 || discount > 100) {
    errors.discount = 'Discount must be between 0% and 100%.';
  }
  return errors;
}

export function validateUserForm(data, isEditing = false) {
  const errors = {};
  if (!data.name || data.name.trim().length < 2) {
    errors.name = 'Full name must be at least 2 characters.';
  }
  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!isEditing && (!data.password || data.password.length < 6)) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (!['ADMIN', 'FACULTY', 'STUDENT'].includes(data.role)) {
    errors.role = 'Select a valid user role.';
  }
  return errors;
}
