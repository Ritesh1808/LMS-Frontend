import { useMemo, useState } from 'react';
import { Users, CheckCircle2, EyeOff } from 'lucide-react';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import { calculateCourseProgress, filterCourses } from '../../utils/lmsCalculations';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function AdminCoursesPage() {
  const { courses, users, chapters, lectures, enrollments, updateCourse } = useLmsData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(null);

  const filtered = useMemo(
    () => filterCourses(courses, { search }),
    [courses, search]
  );

  const getEducatorName = (educatorId) =>
    users.find((u) => u.id === educatorId)?.name || 'CDAC Faculty';

  const handleToggleAccess = async (course) => {
    const nextState = !course.isPublished;
    await updateCourse(course.id, { isPublished: nextState });
    showToast(
      `${course.title} is now ${nextState ? 'Published (Accessible)' : 'Unpublished (Restricted)'}.`
    );
  };

  const enrolledStudentsForSelected = useMemo(() => {
    if (!selectedCourse) return [];
    const courseLectures = lectures.filter((l) => l.courseId === selectedCourse.id);
    return enrollments
      .filter((e) => e.courseId === selectedCourse.id)
      .map((e) => {
        const student = users.find((u) => u.id === e.studentId);
        const progress = calculateCourseProgress(courseLectures, e.completedLectureIds);
        return {
          ...e,
          studentName: student?.name || 'Unknown Student',
          studentEmail: student?.email || '',
          batch: student?.batch || 'CDAC Batch',
          progressPercentage: progress.percentage,
        };
      });
  }, [selectedCourse, enrollments, users, lectures]);

  const columns = [
    {
      key: 'title',
      header: 'Course',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">
            {row.category} · {getEducatorName(row.educatorId)}
          </p>
        </div>
      ),
    },
    {
      key: 'curriculum',
      header: 'Structure',
      render: (row) => {
        const chCount = chapters.filter((c) => c.courseId === row.id).length;
        const lecCount = lectures.filter((l) => l.courseId === row.id).length;
        return (
          <span className="text-xs tabular-nums text-slate-600">
            {chCount} ch · {lecCount} lec
          </span>
        );
      },
    },
    {
      key: 'enrolled',
      header: 'Enrolled',
      align: 'right',
      render: (row) => (
        <span className="font-medium tabular-nums text-slate-900">
          {enrollments.filter((e) => e.courseId === row.id).length}
        </span>
      ),
    },
    {
      key: 'access',
      header: 'Catalog Access',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            row.isPublished ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {row.isPublished ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {row.isPublished ? 'Published' : 'Unpublished'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setSelectedCourse(row)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>View Students</span>
          </button>
          <button
            type="button"
            onClick={() => handleToggleAccess(row)}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
          >
            {row.isPublished ? 'Restrict Access' : 'Publish Course'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Course Access & Enrollments ({filtered.length})
          </h2>
          <p className="text-sm text-slate-500">
            Control course publication availability and inspect enrolled student rosters.
          </p>
        </div>
      </div>

      <div className="max-w-md">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search courses or categories..."
          ariaLabel="Search courses"
        />
      </div>

      <DataTable columns={columns} rows={filtered} emptyMessage="No courses found." />

      <Modal
        isOpen={Boolean(selectedCourse)}
        onClose={() => setSelectedCourse(null)}
        title={selectedCourse ? `Enrolled Students · ${selectedCourse.title}` : ''}
        subtitle={`${enrolledStudentsForSelected.length} student(s) currently enrolled`}
        maxWidth="max-w-2xl"
      >
        {enrolledStudentsForSelected.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No students are currently enrolled in this course.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {enrolledStudentsForSelected.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.studentName}</p>
                  <p className="text-xs text-slate-500">
                    {item.studentEmail} · {item.batch} · Enrolled {item.enrolledAt}
                  </p>
                </div>
                <span className="text-xs font-semibold tabular-nums text-indigo-700">
                  {item.progressPercentage}% complete
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
