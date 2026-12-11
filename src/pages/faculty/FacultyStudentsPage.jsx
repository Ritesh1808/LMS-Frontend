import { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { calculateCourseProgress } from '../../utils/lmsCalculations';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function FacultyStudentsPage() {
  const { user } = useAuth();
  const { users, courses, lectures, enrollments, submissions, assignments } = useLmsData();

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [selectedStudentRow, setSelectedStudentRow] = useState(null);

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );

  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return enrollments
      .filter((e) => myCourseIds.has(e.courseId))
      .filter((e) => courseFilter === 'ALL' || e.courseId === courseFilter)
      .map((e) => {
        const student = users.find((u) => u.id === e.studentId);
        const course = myCourses.find((c) => c.id === e.courseId);
        const courseLectures = lectures.filter((l) => l.courseId === e.courseId);
        const progress = calculateCourseProgress(courseLectures, e.completedLectureIds);
        return {
          id: e.id,
          studentId: e.studentId,
          studentName: student?.name || 'Student',
          studentEmail: student?.email || '',
          batch: student?.batch || 'CDAC Batch',
          rollNumber: student?.rollNumber || 'N/A',
          courseId: e.courseId,
          courseTitle: course?.title || '',
          enrolledAt: e.enrolledAt,
          completedCount: progress.completedCount,
          totalCount: progress.totalCount,
          percentage: progress.percentage,
        };
      })
      .filter((row) => {
        if (!query) return true;
        return `${row.studentName} ${row.studentEmail} ${row.batch} ${row.courseTitle}`
          .toLowerCase()
          .includes(query);
      });
  }, [enrollments, myCourseIds, courseFilter, users, myCourses, lectures, search]);

  const columns = [
    {
      key: 'studentName',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.studentName}</p>
          <p className="text-xs text-slate-500">
            {row.studentEmail} · {row.batch}
          </p>
        </div>
      ),
    },
    {
      key: 'courseTitle',
      header: 'Course',
      render: (row) => <span className="text-sm text-slate-700">{row.courseTitle}</span>,
    },
    {
      key: 'progress',
      header: 'Lectures Completed',
      render: (row) => (
        <div className="min-w-[140px]">
          <div className="flex items-center justify-between text-xs tabular-nums text-slate-600 mb-1">
            <span>
              {row.completedCount}/{row.totalCount}
            </span>
            <span className="font-semibold text-indigo-700">{row.percentage}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${row.percentage}%` }} />
          </div>
        </div>
      ),
    },
    {
      key: 'enrolledAt',
      header: 'Enrolled',
      render: (row) => (
        <span className="text-xs font-mono tabular-nums text-slate-500">{row.enrolledAt}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Details',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedStudentRow(row)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Progress</span>
        </button>
      ),
    },
  ];

  const selectedStudentSubmissions = useMemo(() => {
    if (!selectedStudentRow) return [];
    const courseAsgs = assignments.filter((a) => a.courseId === selectedStudentRow.courseId);
    return courseAsgs.map((a) => {
      const sub = submissions.find(
        (s) => s.assignmentId === a.id && s.studentId === selectedStudentRow.studentId
      );
      return { assignment: a, submission: sub };
    });
  }, [selectedStudentRow, assignments, submissions]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Enrolled Students ({rows.length})
        </h2>
        <p className="text-sm text-slate-500">
          Monitor student lecture completion and assignment status across your courses.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search student name, email, or batch..."
          ariaLabel="Search enrolled students"
        />
        <select
          aria-label="Filter by course"
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All My Courses</option>
          {myCourses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        emptyMessage="No enrolled students match your filter."
      />

      <Modal
        isOpen={Boolean(selectedStudentRow)}
        onClose={() => setSelectedStudentRow(null)}
        title={selectedStudentRow ? `${selectedStudentRow.studentName} · Progress` : ''}
        subtitle={
          selectedStudentRow
            ? `${selectedStudentRow.courseTitle} (${selectedStudentRow.rollNumber})`
            : ''
        }
      >
        {selectedStudentRow && (
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Lectures Completed</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums">
                  {selectedStudentRow.completedCount} of {selectedStudentRow.totalCount}
                </p>
              </div>
              <p className="text-2xl font-bold text-indigo-700 tabular-nums">
                {selectedStudentRow.percentage}%
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Course Assignments</h3>
              {selectedStudentSubmissions.length === 0 ? (
                <p className="text-xs text-slate-500">No assignments posted for this course.</p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                  {selectedStudentSubmissions.map(({ assignment, submission }) => (
                    <div key={assignment.id} className="flex items-center justify-between gap-3 p-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{assignment.title}</p>
                        <p className="text-xs text-slate-500">Due {assignment.dueDate}</p>
                      </div>
                      <span className="text-xs font-medium tabular-nums text-slate-700">
                        {submission
                          ? submission.status === 'GRADED'
                            ? `Graded: ${submission.marks}/${assignment.maxMarks}`
                            : 'Submitted (Pending)'
                          : 'Not Submitted'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
