import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { calculateAverageRating, calculateCourseProgress } from '../../utils/lmsCalculations';
import DataTable from '../../components/common/DataTable';

export default function FacultyReportsPage() {
  const { user } = useAuth();
  const { courses, lectures, enrollments, ratings, assignments, submissions } = useLmsData();

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );

  const reportRows = useMemo(() => {
    return myCourses.map((course) => {
      const cEnrollments = enrollments.filter((e) => e.courseId === course.id);
      const cLectures = lectures.filter((l) => l.courseId === course.id);
      const cRatings = ratings.filter((r) => r.courseId === course.id);
      const cAsgs = assignments.filter((a) => a.courseId === course.id);
      const cAsgIds = new Set(cAsgs.map((a) => a.id));
      const cSubs = submissions.filter((s) => cAsgIds.has(s.assignmentId));

      const avgCompletion =
        cEnrollments.length === 0
          ? 0
          : Math.round(
              cEnrollments.reduce(
                (acc, e) => acc + calculateCourseProgress(cLectures, e.completedLectureIds).percentage,
                0
              ) / cEnrollments.length
            );

      const ratingStats = calculateAverageRating(cRatings);

      return {
        id: course.id,
        title: course.title,
        shortName: course.title.length > 14 ? `${course.title.slice(0, 13)}…` : course.title,
        category: course.category,
        enrolledCount: cEnrollments.length,
        avgCompletion,
        ratingAverage: ratingStats.average,
        ratingCount: ratingStats.count,
        submissionsCount: cSubs.length,
      };
    });
  }, [myCourses, enrollments, lectures, ratings, assignments, submissions]);

  const columns = [
    {
      key: 'title',
      header: 'Course Title',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">{row.category}</p>
        </div>
      ),
    },
    {
      key: 'enrolledCount',
      header: 'Enrollments',
      align: 'right',
      render: (row) => <span className="tabular-nums font-medium">{row.enrolledCount}</span>,
    },
    {
      key: 'avgCompletion',
      header: 'Avg Progress',
      align: 'right',
      render: (row) => <span className="tabular-nums font-semibold text-indigo-700">{row.avgCompletion}%</span>,
    },
    {
      key: 'submissionsCount',
      header: 'Submissions',
      align: 'right',
      render: (row) => <span className="tabular-nums">{row.submissionsCount}</span>,
    },
    {
      key: 'ratingAverage',
      header: 'Course Rating',
      align: 'right',
      render: (row) => (
        <span className="tabular-nums">
          {row.ratingCount > 0 ? `${row.ratingAverage} / 5 (${row.ratingCount})` : 'No ratings'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Academic & Course Reports</h2>
        <p className="text-sm text-slate-500">
          Enrollment statistics, average student progress, and course feedback metrics.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">
          Enrollment & Progress Comparison
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportRows} margin={{ top: 8, right: 16, left: -12, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="shortName" interval={0} tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="avgCompletion" name="Avg Progress (%)" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              <Bar dataKey="enrolledCount" name="Enrolled Students" fill="#0EA5E9" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={reportRows}
        emptyMessage="Create courses to generate performance reports."
      />
    </div>
  );
}
