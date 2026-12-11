import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, PlayCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { calculateCourseProgress } from '../../utils/lmsCalculations';
import CourseCard from '../../components/courses/CourseCard';
import EmptyState from '../../components/common/EmptyState';

export default function StudentMyCoursesPage() {
  const { user } = useAuth();
  const { courses, users, chapters, lectures, ratings, enrollments } = useLmsData();
  const navigate = useNavigate();

  const enrolledItems = useMemo(() => {
    return enrollments
      .filter((e) => e.studentId === user?.id)
      .map((enr) => {
        const course = courses.find((c) => c.id === enr.courseId);
        if (!course) return null;
        const educator = users.find((u) => u.id === course.educatorId);
        const chCount = chapters.filter((ch) => ch.courseId === course.id).length;
        const cLectures = lectures.filter((l) => l.courseId === course.id);
        const cRatings = ratings.filter((r) => r.courseId === course.id);
        const progress = calculateCourseProgress(cLectures, enr.completedLectureIds);
        return {
          course,
          educatorName: educator?.name,
          chCount,
          lecCount: cLectures.length,
          cRatings,
          progressPercent: progress.percentage,
        };
      })
      .filter(Boolean);
  }, [enrollments, user, courses, users, chapters, lectures, ratings]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            My Enrolled Courses ({enrolledItems.length})
          </h2>
          <p className="text-sm text-slate-500">
            Track your progress and launch the lecture player to continue learning.
          </p>
        </div>
        <Link
          to="/student/browse"
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
        >
          Browse More Courses
        </Link>
      </div>

      {enrolledItems.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No enrolled courses yet"
          description="Enroll in a CDAC course from the catalog to see it here."
          actionLabel="Browse Courses"
          onAction={() => navigate('/student/browse')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {enrolledItems.map((item) => (
            <CourseCard
              key={item.course.id}
              course={item.course}
              educatorName={item.educatorName}
              chapterCount={item.chCount}
              lectureCount={item.lecCount}
              ratings={item.cRatings}
              progressPercent={item.progressPercent}
              onSelect={() => navigate(`/student/learn/${item.course.id}`)}
              actionSlot={
                <Link
                  to={`/student/learn/${item.course.id}`}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Continue Learning</span>
                </Link>
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
