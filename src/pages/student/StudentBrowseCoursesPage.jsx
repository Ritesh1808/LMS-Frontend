import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { filterCourses } from '../../utils/lmsCalculations';
import { COURSE_CATEGORIES } from '../../data/seedData';
import SearchBar from '../../components/common/SearchBar';
import CourseCard from '../../components/courses/CourseCard';
import EmptyState from '../../components/common/EmptyState';

export default function StudentBrowseCoursesPage() {
  const { user } = useAuth();
  const { courses, users, chapters, lectures, ratings, enrollments } = useLmsData();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const publishedCourses = useMemo(
    () => filterCourses(courses, { search, category, publishedOnly: true }),
    [courses, search, category]
  );

  const enrolledIds = useMemo(
    () =>
      new Set(
        enrollments.filter((e) => e.studentId === user?.id).map((e) => e.courseId)
      ),
    [enrollments, user]
  );

  const getEducatorName = (educatorId) =>
    users.find((u) => u.id === educatorId)?.name || 'CDAC Faculty';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          CDAC Course Catalog ({publishedCourses.length})
        </h2>
        <p className="text-sm text-slate-500">
          Explore published courses, inspect syllabus chapters, and enroll to begin learning.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search courses by title, topic, or faculty..."
          ariaLabel="Search available courses"
        />
        <select
          aria-label="Filter courses by category"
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

      {publishedCourses.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No matching courses found"
          description="Try clearing your search term or selecting All Categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setCategory('ALL');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {publishedCourses.map((course) => {
            const isEnrolled = enrolledIds.has(course.id);
            const chCount = chapters.filter((ch) => ch.courseId === course.id).length;
            const lecCount = lectures.filter((l) => l.courseId === course.id).length;
            const cRatings = ratings.filter((r) => r.courseId === course.id);

            return (
              <CourseCard
                key={course.id}
                course={course}
                educatorName={getEducatorName(course.educatorId)}
                chapterCount={chCount}
                lectureCount={lecCount}
                ratings={cRatings}
                onSelect={() => navigate(`/student/course/${course.id}`)}
                actionSlot={
                  <div className="flex w-full items-center gap-2">
                    <Link
                      to={`/student/course/${course.id}`}
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      View Details
                    </Link>
                    {isEnrolled && (
                      <Link
                        to={`/student/learn/${course.id}`}
                        className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-medium text-white hover:bg-indigo-700 transition-colors"
                      >
                        Go to Course
                      </Link>
                    )}
                  </div>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
