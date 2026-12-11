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
import { BookOpen, GraduationCap, FileText, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { calculateCourseProgress } from '../../utils/lmsCalculations';
import StatCard from '../../components/dashboard/StatCard';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const { courses, lectures, enrollments, assignments, submissions } = useLmsData();

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );

  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);

  const myEnrollments = useMemo(
    () => enrollments.filter((e) => myCourseIds.has(e.courseId)),
    [enrollments, myCourseIds]
  );

  const myAssignments = useMemo(
    () => assignments.filter((a) => myCourseIds.has(a.courseId)),
    [assignments, myCourseIds]
  );

  const pendingSubmissions = useMemo(() => {
    const myAssignmentIds = new Set(myAssignments.map((a) => a.id));
    return submissions.filter(
      (s) => myAssignmentIds.has(s.assignmentId) && s.status !== 'GRADED'
    );
  }, [myAssignments, submissions]);

  const uniqueStudentCount = useMemo(
    () => new Set(myEnrollments.map((e) => e.studentId)).size,
    [myEnrollments]
  );

  const performanceData = useMemo(() => {
    return myCourses.map((course) => {
      const cEnrollments = myEnrollments.filter((e) => e.courseId === course.id);
      const cLectures = lectures.filter((l) => l.courseId === course.id);
      const avgCompletion =
        cEnrollments.length === 0
          ? 0
          : Math.round(
              cEnrollments.reduce(
                (acc, e) => acc + calculateCourseProgress(cLectures, e.completedLectureIds).percentage,
                0
              ) / cEnrollments.length
            );
      return {
        name: course.title.length > 14 ? `${course.title.slice(0, 13)}…` : course.title,
        enrollments: cEnrollments.length,
        avgCompletion,
      };
    });
  }, [myCourses, myEnrollments, lectures]);

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Courses Created"
          value={myCourses.length}
          helper={`${myCourses.filter((c) => c.isPublished).length} published`}
          icon={BookOpen}
          tone="indigo"
        />
        <StatCard
          label="Enrolled Students"
          value={uniqueStudentCount}
          helper={`${myEnrollments.length} total course enrollments`}
          icon={GraduationCap}
          tone="blue"
        />
        <StatCard
          label="Total Assignments"
          value={myAssignments.length}
          helper="Active assessments"
          icon={FileText}
          tone="emerald"
        />
        <StatCard
          label="Pending Submissions"
          value={pendingSubmissions.length}
          helper="Awaiting faculty review"
          icon={Clock}
          tone="amber"
        />
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Course Performance Statistics
              </h2>
              <p className="text-xs text-slate-500">
                Average student lecture completion (%) and enrolled count
              </p>
            </div>
            <Link
              to="/faculty/reports"
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap"
            >
              Detailed Reports
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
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
                <Bar dataKey="avgCompletion" name="Avg Completion (%)" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                <Bar dataKey="enrollments" name="Enrolled Students" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Quick Faculty Actions</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Jump directly to curriculum and grading tasks
            </p>
            <div className="mt-4 space-y-2.5">
              <Link
                to="/faculty/courses"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
              >
                <span>Manage Courses & Chapters</span>
                <ArrowRight className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              </Link>
              <Link
                to="/faculty/assignments"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
              >
                <span>Review Submissions ({pendingSubmissions.length})</span>
                <ArrowRight className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              </Link>
              <Link
                to="/faculty/quizzes"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
              >
                <span>Create & Review Quizzes</span>
                <ArrowRight className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              </Link>
              <Link
                to="/faculty/students"
                className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
              >
                <span>Track Enrolled Students</span>
                <ArrowRight className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
