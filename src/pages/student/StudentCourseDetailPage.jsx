import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  PlayCircle,
  Star,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import {
  calculateAverageRating,
  calculateDiscountedPrice,
  formatCurrencyINR,
  formatDuration,
} from '../../utils/lmsCalculations';
import EmptyState from '../../components/common/EmptyState';

export default function StudentCourseDetailPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    courses,
    users,
    chapters,
    lectures,
    enrollments,
    ratings,
    enrollInCourse,
    submitRating,
  } = useLmsData();
  const { showToast } = useToast();

  const course = courses.find((c) => c.id === courseId);
  const educator = users.find((u) => u.id === course?.educatorId);

  const isEnrolled = useMemo(
    () => enrollments.some((e) => e.studentId === user?.id && e.courseId === courseId),
    [enrollments, user, courseId]
  );

  const courseChapters = useMemo(
    () =>
      chapters
        .filter((ch) => ch.courseId === courseId)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [chapters, courseId]
  );

  const courseLectures = useMemo(
    () => lectures.filter((l) => l.courseId === courseId),
    [lectures, courseId]
  );

  const courseRatings = useMemo(
    () => ratings.filter((r) => r.courseId === courseId),
    [ratings, courseId]
  );
  const { average, count } = calculateAverageRating(courseRatings);

  const myExistingRating = useMemo(
    () => courseRatings.find((r) => r.studentId === user?.id),
    [courseRatings, user]
  );

  const [ratingScore, setRatingScore] = useState(myExistingRating?.score || 5);
  const [reviewText, setReviewText] = useState(myExistingRating?.review || '');
  const [enrolling, setEnrolling] = useState(false);
  const [ratingSaving, setRatingSaving] = useState(false);

  if (!course) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="This course may have been removed."
      />
    );
  }

  const finalPrice = calculateDiscountedPrice(course.price, course.discount);
  const totalMinutes = courseLectures.reduce(
    (sum, lec) => sum + (Number(lec.durationMinutes) || 0),
    0
  );

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await enrollInCourse(course.id);
      showToast(`Enrolled in "${course.title}".`);
    } finally {
      setEnrolling(false);
    }
  };

  const handleRatingSubmit = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) {
      showToast('Please write a brief review before submitting your rating.', 'error');
      return;
    }
    setRatingSaving(true);
    try {
      await submitRating(course.id, ratingScore, reviewText);
      showToast('Course rating and review saved.');
    } finally {
      setRatingSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Link
        to="/student/browse"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Course Catalog
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-indigo-700">{course.category}</span>
              <span aria-hidden="true">·</span>
              <span>{course.level}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-medium text-slate-700 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {count > 0 ? `${average} (${count} reviews)` : 'No reviews yet'}
              </span>
            </div>

            <h2 className="mt-2.5 font-display text-2xl font-bold text-slate-900">
              {course.title}
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">{course.description}</p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>
              Educator: <strong className="text-slate-900">{educator?.name || 'CDAC Faculty'}</strong>
            </span>
            <span className="tabular-nums">
              {courseChapters.length} chapters · {courseLectures.length} lectures ·{' '}
              {formatDuration(totalMinutes)} total
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
          <div className="aspect-[16/9] bg-slate-100">
            <img
              src={course.thumbnail}
              alt={course.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-2xl font-bold text-slate-900">
                  {formatCurrencyINR(finalPrice)}
                </span>
                {course.discount > 0 && course.price > 0 && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      {formatCurrencyINR(course.price)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {course.discount}% off
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="mt-5">
              {isEnrolled ? (
                <button
                  type="button"
                  onClick={() => navigate(`/student/learn/${course.id}`)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Continue Learning</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{enrolling ? 'Enrolling...' : 'Enroll Now'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Curriculum Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="text-base font-semibold text-slate-900 mb-4">Course Curriculum</h3>
        {courseChapters.length === 0 ? (
          <p className="text-sm text-slate-500">Curriculum chapters are being prepared.</p>
        ) : (
          <div className="space-y-4">
            {courseChapters.map((chapter) => {
              const chLectures = courseLectures
                .filter((l) => l.chapterId === chapter.id)
                .sort((a, b) => a.orderIndex - b.orderIndex);
              return (
                <div
                  key={chapter.id}
                  className="rounded-lg border border-slate-200 overflow-hidden"
                >
                  <div className="bg-slate-50 px-4 py-3 flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-900">{chapter.title}</h4>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {chLectures.length} lectures
                    </span>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {chLectures.map((lec) => {
                      const canOpen = isEnrolled || lec.isPreview;
                      return (
                        <li
                          key={lec.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {canOpen ? (
                              <PlayCircle
                                className="h-4 w-4 text-indigo-600 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Lock
                                className="h-4 w-4 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate text-slate-800">{lec.title}</span>
                            {lec.isPreview && !isEnrolled && (
                              <span className="text-xs font-medium text-indigo-600 shrink-0">
                                Preview
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                            {formatDuration(lec.durationMinutes)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Ratings & Reviews */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            Student Reviews ({courseRatings.length})
          </h3>
          {courseRatings.length === 0 ? (
            <p className="text-sm text-slate-500">
              No student reviews yet. Be the first to rate this course after enrolling.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {courseRatings.map((rat) => {
                const author = users.find((u) => u.id === rat.studentId);
                return (
                  <div key={rat.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-slate-900">
                        {author?.name || 'CDAC Student'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-slate-700">
                        <Star
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                        {rat.score}/5
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{rat.review}</p>
                    <p className="mt-1 text-xs font-mono text-slate-400">{rat.createdAt}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-base font-semibold text-slate-900">Rate This Course</h3>
          <p className="mt-1 text-xs text-slate-500">
            {isEnrolled
              ? 'Share your experience to help fellow CDAC learners.'
              : 'Enroll in this course to submit a rating and review.'}
          </p>

          <form onSubmit={handleRatingSubmit} className="mt-4 space-y-4">
            <div>
              <span className="block text-xs font-medium text-slate-700 mb-1.5">Rating</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    disabled={!isEnrolled}
                    onClick={() => setRatingScore(star)}
                    aria-label={`Rate ${star} out of 5 stars`}
                    className="p-1 rounded hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= ratingScore
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="course-review" className="block text-xs font-medium text-slate-700">
                Your Review
              </label>
              <textarea
                id="course-review"
                rows={3}
                disabled={!isEnrolled}
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Write concise feedback on lecture clarity and labs..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 disabled:bg-slate-50"
              />
            </div>

            <button
              type="submit"
              disabled={!isEnrolled || ratingSaving}
              className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-slate-300 transition-colors"
            >
              {ratingSaving
                ? 'Submitting...'
                : myExistingRating
                ? 'Update Rating & Review'
                : 'Submit Review'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
