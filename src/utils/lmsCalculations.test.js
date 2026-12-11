import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountedPrice,
  calculateCourseProgress,
  calculateOverallStudentProgress,
  calculateAverageRating,
  gradeQuizAttempt,
  filterCourses,
  filterUsers,
  formatDuration,
  validateCourseForm,
  validateUserForm,
} from './lmsCalculations.js';

test('calculateDiscountedPrice applies percentage and clamps bounds', () => {
  assert.equal(calculateDiscountedPrice(5000, 20), 4000);
  assert.equal(calculateDiscountedPrice(5000, 0), 5000);
  assert.equal(calculateDiscountedPrice(5000, 150), 0);
  assert.equal(calculateDiscountedPrice(-200, 10), 0);
});

test('calculateCourseProgress computes accurate completion percentage', () => {
  const lectures = [{ id: 'l1' }, { id: 'l2' }, { id: 'l3' }, { id: 'l4' }];
  assert.deepEqual(calculateCourseProgress(lectures, ['l1', 'l3']), {
    completedCount: 2,
    totalCount: 4,
    percentage: 50,
  });
  assert.deepEqual(calculateCourseProgress([], ['l1']), {
    completedCount: 0,
    totalCount: 0,
    percentage: 0,
  });
});

test('calculateOverallStudentProgress aggregates across multiple courses', () => {
  const enrollments = [
    { courseId: 'c1', completedLectureIds: ['l1', 'l2'] },
    { courseId: 'c2', completedLectureIds: [] },
  ];
  const lectures = [
    { id: 'l1', courseId: 'c1' },
    { id: 'l2', courseId: 'c1' },
    { id: 'l3', courseId: 'c2' },
    { id: 'l4', courseId: 'c2' },
  ];
  assert.deepEqual(calculateOverallStudentProgress(enrollments, lectures), {
    totalCompletedLectures: 2,
    totalEnrolledLectures: 4,
    averagePercentage: 50,
  });
});

test('calculateAverageRating computes one-decimal average and count', () => {
  assert.deepEqual(calculateAverageRating([{ score: 5 }, { score: 4 }, { score: 4 }]), {
    average: 4.3,
    count: 3,
  });
  assert.deepEqual(calculateAverageRating([]), { average: 0, count: 0 });
});

test('gradeQuizAttempt scores answers and determines pass status', () => {
  const questions = [
    { id: 'q1', correctIndex: 1 },
    { id: 'q2', correctIndex: 0 },
    { id: 'q3', correctIndex: 2 },
  ];
  const passResult = gradeQuizAttempt(questions, { q1: 1, q2: 0, q3: 1 });
  assert.equal(passResult.score, 2);
  assert.equal(passResult.percentage, 67);
  assert.equal(passResult.passed, true);

  const failResult = gradeQuizAttempt(questions, { q1: 0, q2: 1, q3: 0 });
  assert.equal(failResult.score, 0);
  assert.equal(failResult.passed, false);
});

test('filterCourses filters by published flag, category, and search query', () => {
  const courses = [
    { id: '1', title: 'Spring Boot', description: 'Microservices', category: 'Backend', isPublished: true },
    { id: '2', title: 'React UI', description: 'Hooks and Router', category: 'Frontend', isPublished: false },
  ];
  assert.equal(filterCourses(courses, { publishedOnly: true }).length, 1);
  assert.equal(filterCourses(courses, { category: 'Frontend' }).length, 1);
  assert.equal(filterCourses(courses, { search: 'micro' }).length, 1);
});

test('filterUsers filters by role, status, and search query', () => {
  const users = [
    { name: 'Aarav', email: 'aarav@cdac.in', role: 'STUDENT', status: 'ACTIVE' },
    { name: 'Dr. Kulkarni', email: 'admin@cdac.in', role: 'ADMIN', status: 'ACTIVE' },
  ];
  assert.equal(filterUsers(users, { role: 'STUDENT' }).length, 1);
  assert.equal(filterUsers(users, { search: 'kulkarni' }).length, 1);
});

test('formatDuration formats minutes into readable hours/minutes', () => {
  assert.equal(formatDuration(45), '45m');
  assert.equal(formatDuration(120), '2h');
  assert.equal(formatDuration(95), '1h 35m');
});

test('validateCourseForm and validateUserForm return field-level errors', () => {
  const courseErrors = validateCourseForm({ title: 'Hi', description: 'Short', category: '', price: -5, discount: 120 });
  assert.ok(courseErrors.title && courseErrors.description && courseErrors.category && courseErrors.price && courseErrors.discount);

  const userErrors = validateUserForm({ name: 'A', email: 'bad', password: '123', role: 'NONE' });
  assert.ok(userErrors.name && userErrors.email && userErrors.password && userErrors.role);
});
