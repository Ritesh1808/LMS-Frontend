import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { PlayCircle, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import {
  calculateCourseProgress,
  calculateOverallStudentProgress,
} from '../../utils/lmsCalculations';
import StatCard from '../../components/dashboard/StatCard';
import EmptyState from '../../components/common/EmptyState';

export default function StudentProgressPage() {
  const { user } = useAuth();
  const { courses, lectures, enrollments, quizAttempts, submissions } = useLmsData();

  const myEnrollments = useMemo(
    () => enrollments.filter((e) => e.studentId === user?.id),
    [enrollments, user]
  );

  const overall = useMemo(
    () => calculateOverallStudentProgress(myEnrollments, lectures),
    [myEnrollments, lectures]
  );

  const mySubmissions = useMemo(
    () => submissions.filter((s) => s.studentId === user?.id),
    [submissions, user]
  );

  const myQuizAttempts = useMemo(
    () => quizAttempts.filter((qa) => qa.studentId === user?.id),
    [quizAttempts, user]
  );

  const courseBreakdown = useMemo(() => {
    return myEnrollments
      .map((enr) => {
        const course = courses.find((c) => c.id === enr.courseId);
        if (!course) return null;
        const cLecs = lectures.filter((l) => l.courseId === course.id);
        const progress = calculateCourseProgress(cLecs, enr.completedLectureIds);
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
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Learning Progress Tracker</h2>
        <p className="text-sm text-slate-500">
          Detailed course-wise lecture completion, quiz scores, and assignment milestones.
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Overall Completion"
          value={`${overall.averagePercentage}%`}
          helper={`${overall.totalCompletedLectures} of ${overall.totalEnrolledLectures} lectures`}
          icon={TrendingUp}
          tone="indigo"
        />
        <StatCard
          label="Assignments Submitted"
          value={mySubmissions.length}
          helper={`${mySubmissions.filter((s) => s.status === 'GRADED').length} graded`}
          tone="emerald"
        />
        <StatCard
          label="Quizzes Completed"
          value={myQuizAttempts.length}
          helper={`${myQuizAttempts.filter((q) => q.passed).length} passed`}
          tone="blue"
        />
      </section>

      {courseBreakdown.length === 0 ? (
        <EmptyState
          title="No enrolled courses to track"
          description="Enroll in a course to see your lecture completion analytics here."
        />
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900 mb-4">
              Course-Wise Progress (%)
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={courseBreakdown}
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

          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {courseBreakdown.map((item) => (
              <div
                key={item.course.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{item.course.title}</p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    {item.completedCount} of {item.totalCount} lectures completed
                  </p>
                  <div className="mt-2.5 h-2 w-full max-w-md rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 transition-all"
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-base font-bold text-indigo-700 tabular-nums">
                    {item.percentage}%
                  </span>
                  <Link
                    to={`/student/learn/${item.course.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Open Player</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
