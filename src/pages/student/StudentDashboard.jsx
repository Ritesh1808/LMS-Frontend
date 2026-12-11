import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  BookOpen,
  CheckCircle2,
  FileText,
  CheckSquare,
  ArrowRight,
  PlayCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import {
  calculateCourseProgress,
  calculateOverallStudentProgress,
} from '../../utils/lmsCalculations';
import StatCard from '../../components/dashboard/StatCard';
import EmptyState from '../../components/common/EmptyState';

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const {
    courses,
    lectures,
    enrollments,
    assignments,
    submissions,
    quizzes,
    quizAttempts,
  } = useLmsData();

  const myEnrollments = useMemo(
    () => enrollments.filter((e) => e.studentId === user?.id),
    [enrollments, user]
  );

  const myCourseIds = useMemo(
    () => new Set(myEnrollments.map((e) => e.courseId)),
    [myEnrollments]
  );

  const overall = useMemo(
    () => calculateOverallStudentProgress(myEnrollments, lectures),
    [myEnrollments, lectures]
  );

  const pendingAssignmentsCount = useMemo(() => {
    const myAsgs = assignments.filter((a) => myCourseIds.has(a.courseId));
    return myAsgs.filter(
      (a) => !submissions.some((s) => s.assignmentId === a.id && s.studentId === user?.id)
    ).length;
  }, [assignments, myCourseIds, submissions, user]);

  const availableQuizzesCount = useMemo(() => {
    const myQuizzes = quizzes.filter((q) => myCourseIds.has(q.courseId));
    return myQuizzes.filter(
      (q) => !quizAttempts.some((qa) => qa.quizId === q.id && qa.studentId === user?.id)
    ).length;
  }, [quizzes, myCourseIds, quizAttempts, user]);

  const enrolledCourseCards = useMemo(() => {
    return myEnrollments
      .map((enr) => {
        const course = courses.find((c) => c.id === enr.courseId);
        if (!course) return null;
        const cLectures = lectures.filter((l) => l.courseId === course.id);
        const progress = calculateCourseProgress(cLectures, enr.completedLectureIds);
        return {
          course,
          shortName: course.title.length > 14 ? `${course.title.slice(0, 13)}…` : course.title,
          ...progress,
        };
      })
      .filter(Boolean);
  }, [myEnrollments, courses, lectures]);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Enrolled Courses"
          value={myEnrollments.length}
          helper={`${overall.averagePercentage}% overall progress`}
          icon={BookOpen}
          tone="indigo"
        />
        <StatCard
          label="Completed Lectures"
          value={`${overall.totalCompletedLectures}/${overall.totalEnrolledLectures}`}
          helper="Across enrolled courses"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="Pending Assignments"
          value={pendingAssignmentsCount}
          helper="Due for submission"
          icon={FileText}
          tone="amber"
        />
        <StatCard
          label="Available Quizzes"
          value={availableQuizzesCount}
          helper="Unattempted assessments"
          icon={CheckSquare}
          tone="blue"
        />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Overall Learning Progress</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Completed {overall.totalCompletedLectures} of {overall.totalEnrolledLectures} total lectures
            </p>
          </div>
          <span className="text-xl font-bold text-indigo-700 tabular-nums">
            {overall.averagePercentage}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${overall.averagePercentage}%` }}
          />
        </div>
      </section>

      {enrolledCourseCards.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="You have not enrolled in any courses yet"
          description="Browse the CDAC course catalog to start learning Java, React, SQL, and Cloud technologies."
          actionLabel="Browse Courses"
          onAction={() => navigate('/student/browse')}
        />
      ) : (
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Course Progress</h2>
                <p className="text-xs text-slate-500">Completion percentage per enrolled course</p>
              </div>
              <Link
                to="/student/progress"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
              >
                Full Progress
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={enrolledCourseCards}
                  margin={{ top: 8, right: 12, left: -16, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="shortName" interval={0} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="percentage" name="Completed (%)" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-base font-semibold text-slate-900">Continue Learning</h2>
              <Link
                to="/student/courses"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                All Enrolled
              </Link>
            </div>
            <div className="space-y-3">
              {enrolledCourseCards.map(({ course, completedCount, totalCount, percentage }) => (
                <div
                  key={course.id}
                  className="rounded-lg border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">{course.title}</p>
                    <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                      {completedCount}/{totalCount} lectures · {percentage}% complete
                    </p>
                  </div>
                  <Link
                    to={`/student/learn/${course.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 shrink-0 whitespace-nowrap"
                  >
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Resume</span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
