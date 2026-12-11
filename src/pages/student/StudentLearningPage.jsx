import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import { calculateCourseProgress, formatDuration } from '../../utils/lmsCalculations';
import EmptyState from '../../components/common/EmptyState';

export default function StudentLearningPage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const {
    courses,
    chapters,
    lectures,
    enrollments,
    toggleLectureComplete,
  } = useLmsData();
  const { showToast } = useToast();

  const course = courses.find((c) => c.id === courseId);
  const enrollment = useMemo(
    () => enrollments.find((e) => e.studentId === user?.id && e.courseId === courseId),
    [enrollments, user, courseId]
  );

  const courseChapters = useMemo(
    () =>
      chapters
        .filter((ch) => ch.courseId === courseId)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [chapters, courseId]
  );

  const orderedLectures = useMemo(() => {
    const list = [];
    for (const ch of courseChapters) {
      const chLecs = lectures
        .filter((l) => l.chapterId === ch.id)
        .sort((a, b) => a.orderIndex - b.orderIndex);
      list.push(...chLecs);
    }
    return list;
  }, [courseChapters, lectures]);

  const [activeLectureId, setActiveLectureId] = useState(orderedLectures[0]?.id || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackPercent, setPlaybackPercent] = useState(0);

  useEffect(() => {
    if (!activeLectureId && orderedLectures.length > 0) {
      setActiveLectureId(orderedLectures[0].id);
    }
  }, [activeLectureId, orderedLectures]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      setPlaybackPercent((prev) => (prev >= 100 ? 100 : prev + 2));
    }, 600);
    return () => clearInterval(timer);
  }, [isPlaying]);

  if (!course || !enrollment) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course access unavailable"
        description="Please enroll in this course before opening the learning player."
      />
    );
  }

  const activeIndex = orderedLectures.findIndex((l) => l.id === activeLectureId);
  const activeLecture = orderedLectures[activeIndex] || orderedLectures[0];
  const completedSet = new Set(enrollment.completedLectureIds || []);
  const isCompleted = activeLecture ? completedSet.has(activeLecture.id) : false;
  const progress = calculateCourseProgress(orderedLectures, enrollment.completedLectureIds);

  const handleToggleCompleted = async () => {
    if (!activeLecture) return;
    await toggleLectureComplete(course.id, activeLecture.id);
    showToast(
      isCompleted
        ? `Marked "${activeLecture.title}" as incomplete.`
        : `Completed "${activeLecture.title}".`
    );
  };

  const selectLecture = (lectureId) => {
    setActiveLectureId(lectureId);
    setPlaybackPercent(0);
    setIsPlaying(false);
  };

  const isExternalHttpVideo =
    activeLecture?.videoUrl &&
    (activeLecture.videoUrl.startsWith('http://') ||
      activeLecture.videoUrl.startsWith('https://'));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/student/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to My Courses
          </Link>
          <h2 className="mt-1 text-lg font-bold text-slate-900">{course.title}</h2>
        </div>

        <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white px-4 py-2">
          <div className="text-right tabular-nums">
            <p className="text-xs text-slate-500">Course Progress</p>
            <p className="text-sm font-bold text-indigo-700">
              {progress.completedCount}/{progress.totalCount} lectures ({progress.percentage}%)
            </p>
          </div>
          <div className="w-24 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {orderedLectures.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No lectures published yet"
          description="Your faculty will add video lectures to this course soon."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Video Lecture Player Area */}
          <div className="lg:col-span-8 space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
              {isExternalHttpVideo ? (
                <div className="aspect-video w-full bg-black">
                  <video
                    key={activeLecture.id}
                    src={activeLecture.videoUrl}
                    controls
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full flex flex-col justify-between bg-slate-900 p-6 sm:p-8 text-white">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>CDAC Lecture Stream</span>
                    <span className="font-mono tabular-nums">
                      Duration: {formatDuration(activeLecture.durationMinutes)}
                    </span>
                  </div>

                  <div className="my-auto max-w-2xl">
                    <p className="text-xs font-medium text-indigo-300">
                      Lecture {activeIndex + 1} of {orderedLectures.length}
                    </p>
                    <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                      {activeLecture.title}
                    </h3>
                    {activeLecture.summary && (
                      <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                        {activeLecture.summary}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <input
                      type="range"
                      aria-label="Lecture playback progress"
                      min="0"
                      max="100"
                      value={playbackPercent}
                      onChange={(e) => setPlaybackPercent(Number(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
                      >
                        {isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pause Lecture</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Play Lecture</span>
                          </>
                        )}
                      </button>
                      <span className="text-xs font-mono tabular-nums text-slate-400">
                        {playbackPercent}% watched
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Lecture Controls & Completion Action */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-slate-900">
                  {activeLecture.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {activeLecture.summary || 'Watch the lecture and mark it completed to advance your progress.'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => selectLecture(orderedLectures[activeIndex - 1].id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleCompleted}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    isCompleted
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
                </button>

                <button
                  type="button"
                  disabled={activeIndex >= orderedLectures.length - 1}
                  onClick={() => selectLecture(orderedLectures[activeIndex + 1].id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Chapter & Lecture Navigation Sidebar */}
          <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-3.5">
              <h3 className="text-sm font-semibold text-slate-900">Course Content</h3>
              <p className="text-xs text-slate-500 tabular-nums">
                {courseChapters.length} chapters · {orderedLectures.length} lectures
              </p>
            </div>

            <div className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
              {courseChapters.map((chapter) => {
                const chLecs = lectures
                  .filter((l) => l.chapterId === chapter.id)
                  .sort((a, b) => a.orderIndex - b.orderIndex);
                return (
                  <div key={chapter.id}>
                    <div className="bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700">
                      {chapter.title}
                    </div>
                    <ul className="divide-y divide-slate-100">
                      {chLecs.map((lec) => {
                        const active = lec.id === activeLecture?.id;
                        const done = completedSet.has(lec.id);
                        return (
                          <li key={lec.id}>
                            <button
                              type="button"
                              onClick={() => selectLecture(lec.id)}
                              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                                active ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2
                                  className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                                    active ? 'text-indigo-600' : 'text-slate-300'
                                  }`}
                                  aria-hidden="true"
                                />
                              )}
                              <div className="min-w-0 flex-1">
                                <p
                                  className={`text-xs font-medium leading-snug ${
                                    active ? 'text-indigo-800 font-semibold' : 'text-slate-800'
                                  }`}
                                >
                                  {lec.title}
                                </p>
                                <p className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-400">
                                  {formatDuration(lec.durationMinutes)}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
