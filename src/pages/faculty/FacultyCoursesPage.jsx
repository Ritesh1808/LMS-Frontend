import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Layers, Eye, EyeOff, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import { filterCourses } from '../../utils/lmsCalculations';
import { COURSE_CATEGORIES } from '../../data/seedData';
import SearchBar from '../../components/common/SearchBar';
import CourseCard from '../../components/courses/CourseCard';
import CourseFormModal from '../../components/forms/CourseFormModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

export default function FacultyCoursesPage() {
  const { user } = useAuth();
  const {
    courses,
    chapters,
    lectures,
    ratings,
    createCourse,
    updateCourse,
    deleteCourse,
  } = useLmsData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [busy, setBusy] = useState(false);

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );

  const filtered = useMemo(
    () => filterCourses(myCourses, { search, category }),
    [myCourses, search, category]
  );

  const handleSave = async (form) => {
    if (editingCourse) {
      await updateCourse(editingCourse.id, form);
      showToast(`Updated course "${form.title}".`);
    } else {
      await createCourse(form);
      showToast(`Created course "${form.title}".`);
    }
  };

  const handleTogglePublish = async (course) => {
    const next = !course.isPublished;
    await updateCourse(course.id, { isPublished: next });
    showToast(`"${course.title}" is now ${next ? 'Published' : 'Unpublished'}.`);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCourse) return;
    setBusy(true);
    try {
      await deleteCourse(deletingCourse.id);
      showToast(`Deleted "${deletingCourse.title}".`);
      setDeletingCourse(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            My Courses ({filtered.length})
          </h2>
          <p className="text-sm text-slate-500">
            Create courses, configure pricing and discounts, and build chapter/lecture curricula.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingCourse(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Course</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search your courses..."
          ariaLabel="Search faculty courses"
        />
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {COURSE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your criteria"
          description="Create a new CDAC course or clear your active search filters."
          actionLabel="Create Course"
          onAction={() => {
            setEditingCourse(null);
            setModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => {
            const chCount = chapters.filter((ch) => ch.courseId === course.id).length;
            const lecCount = lectures.filter((l) => l.courseId === course.id).length;
            const cRatings = ratings.filter((r) => r.courseId === course.id);

            return (
              <CourseCard
                key={course.id}
                course={course}
                educatorName={user?.name}
                chapterCount={chCount}
                lectureCount={lecCount}
                ratings={cRatings}
                actionSlot={
                  <div className="flex w-full flex-wrap items-center gap-2">
                    <Link
                      to={`/faculty/courses/${course.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                    >
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Curriculum</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(course)}
                      title={course.isPublished ? 'Unpublish course' : 'Publish course'}
                      aria-label={
                        course.isPublished
                          ? `Unpublish ${course.title}`
                          : `Publish ${course.title}`
                      }
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      {course.isPublished ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(course);
                        setModalOpen(true);
                      }}
                      aria-label={`Edit ${course.title}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCourse(course)}
                      aria-label={`Delete ${course.title}`}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                }
              />
            );
          })}
        </div>
      )}

      <CourseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialCourse={editingCourse}
        onSubmit={handleSave}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Course"
        message={`Deleting "${deletingCourse?.title}" will permanently remove all its chapters, lectures, assignments, and student enrollments.`}
        confirmLabel="Delete Course"
        busy={busy}
      />
    </div>
  );
}
