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
import { Users, GraduationCap, BookOpen, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLmsData } from '../../context/LmsDataContext';
import StatCard from '../../components/dashboard/StatCard';

export default function AdminDashboard() {
  const { users, courses, enrollments, activities } = useLmsData();

  const stats = useMemo(() => {
    const totalStudents = users.filter((u) => u.role === 'STUDENT').length;
    const totalFaculty = users.filter((u) => u.role === 'FACULTY').length;
    const totalCourses = courses.length;
    const activeCourses = courses.filter((c) => c.isPublished).length;
    return { totalStudents, totalFaculty, totalCourses, activeCourses };
  }, [users, courses]);

  const courseEnrollmentChartData = useMemo(() => {
    return courses.map((course) => ({
      name: course.title.length > 13 ? `${course.title.slice(0, 12)}…` : course.title,
      students: enrollments.filter((e) => e.courseId === course.id).length,
    }));
  }, [courses, enrollments]);

  const roleBreakdownData = useMemo(() => {
    const counts = { ADMIN: 0, FACULTY: 0, STUDENT: 0 };
    users.forEach((u) => {
      if (counts[u.role] !== undefined) counts[u.role] += 1;
    });
    return [
      { role: 'Students', count: counts.STUDENT },
      { role: 'Faculty', count: counts.FACULTY },
      { role: 'Admins', count: counts.ADMIN },
    ];
  }, [users]);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={stats.totalStudents}
          helper={`${users.filter((u) => u.role === 'STUDENT' && u.status === 'ACTIVE').length} active accounts`}
          icon={GraduationCap}
          tone="indigo"
        />
        <StatCard
          label="Total Faculty"
          value={stats.totalFaculty}
          helper="Course educators"
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Total Courses"
          value={stats.totalCourses}
          helper="Across CDAC categories"
          icon={BookOpen}
          tone="amber"
        />
        <StatCard
          label="Active Courses"
          value={stats.activeCourses}
          helper={`${stats.totalCourses - stats.activeCourses} draft courses`}
          icon={CheckCircle2}
          tone="emerald"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Course Enrollment Distribution
              </h2>
              <p className="text-xs text-slate-500">Enrolled students per CDAC course</p>
            </div>
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              Manage Access
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={courseEnrollmentChartData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" interval={0} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="students" name="Enrolled Students" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Portal User Composition</h2>
              <p className="text-xs text-slate-500">Registered accounts by role</p>
            </div>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              Manage Users
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roleBreakdownData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="role" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Users" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">Recent Portal Activities</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Latest user enrollments, grading updates, and course actions
        </p>

        {activities.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No recent activities recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {activities.slice(0, 8).map((item) => (
              <li
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-3 text-sm"
              >
                <div className="min-w-0">
                  <span className="font-medium text-slate-900">{item.actorName}</span>
                  <span className="text-slate-500"> · {item.action} · </span>
                  <span className="font-medium text-indigo-700">{item.target}</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                  {item.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
