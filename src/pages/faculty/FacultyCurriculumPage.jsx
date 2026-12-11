import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  PlayCircle,
  BookOpen,
} from 'lucide-react';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import { formatDuration } from '../../utils/lmsCalculations';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

export default function FacultyCurriculumPage() {
  const { courseId } = useParams();
  const {
    courses,
    chapters,
    lectures,
    saveChapter,
    deleteChapter,
    saveLecture,
    deleteLecture,
  } = useLmsData();
  const { showToast } = useToast();

  const course = courses.find((c) => c.id === courseId);

  const courseChapters = useMemo(
    () =>
      chapters
        .filter((ch) => ch.courseId === courseId)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    [chapters, courseId]
  );

  const [chapterModal, setChapterModal] = useState({ open: false, chapter: null });
  const [chapterTitle, setChapterTitle] = useState('');
  const [chapterError, setChapterError] = useState('');

  const [lectureModal, setLectureModal] = useState({
    open: false,
    chapterId: null,
    lecture: null,
  });
  const [lectureForm, setLectureForm] = useState({
    title: '',
    durationMinutes: 25,
    videoUrl: 'demo://lecture-stream',
    isPreview: false,
    summary: '',
  });
  const [lectureError, setLectureError] = useState('');

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!course) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Course not found"
        description="This course may have been deleted or does not exist."
      />
    );
  }

  const openChapterModal = (chapter = null) => {
    setChapterTitle(chapter?.title || '');
    setChapterError('');
    setChapterModal({ open: true, chapter });
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    if (!chapterTitle.trim() || chapterTitle.trim().length < 3) {
      setChapterError('Chapter title must be at least 3 characters.');
      return;
    }
    await saveChapter({
      id: chapterModal.chapter?.id,
      courseId,
      title: chapterTitle,
    });
    showToast(chapterModal.chapter ? 'Chapter updated.' : 'Chapter added.');
    setChapterModal({ open: false, chapter: null });
  };

  const openLectureModal = (chapterId, lecture = null) => {
    setLectureForm({
      title: lecture?.title || '',
      durationMinutes: lecture?.durationMinutes || 25,
      videoUrl: lecture?.videoUrl || 'demo://lecture-stream',
      isPreview: Boolean(lecture?.isPreview),
      summary: lecture?.summary || '',
    });
    setLectureError('');
    setLectureModal({ open: true, chapterId, lecture });
  };

  const handleSaveLecture = async (e) => {
    e.preventDefault();
    if (!lectureForm.title.trim() || lectureForm.title.trim().length < 3) {
      setLectureError('Lecture title must be at least 3 characters.');
      return;
    }
    if (Number(lectureForm.durationMinutes) <= 0) {
      setLectureError('Lecture duration must be greater than 0 minutes.');
      return;
    }
    await saveLecture({
      id: lectureModal.lecture?.id,
      chapterId: lectureModal.chapterId,
      courseId,
      ...lectureForm,
    });
    showToast(lectureModal.lecture ? 'Lecture updated.' : 'Lecture added.');
    setLectureModal({ open: false, chapterId: null, lecture: null });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      if (confirmDelete.type === 'chapter') {
        await deleteChapter(confirmDelete.item.id);
        showToast('Chapter and its lectures removed.');
      } else {
        await deleteLecture(confirmDelete.item.id);
        showToast('Lecture removed.');
      }
      setConfirmDelete(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            to="/faculty/courses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Course Management
          </Link>
          <h2 className="mt-1.5 text-xl font-bold text-slate-900">{course.title}</h2>
          <p className="text-sm text-slate-500">
            {course.category} · {courseChapters.length} chapters ·{' '}
            {lectures.filter((l) => l.courseId === courseId).length} lectures
          </p>
        </div>

        <button
          type="button"
          onClick={() => openChapterModal(null)}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Chapter</span>
        </button>
      </div>

      {courseChapters.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No chapters in this course yet"
          description="Add your first chapter to start organizing video lectures."
          actionLabel="Add First Chapter"
          onAction={() => openChapterModal(null)}
        />
      ) : (
        <div className="space-y-4">
          {courseChapters.map((chapter) => {
            const chapterLectures = lectures
              .filter((l) => l.chapterId === chapter.id)
              .sort((a, b) => a.orderIndex - b.orderIndex);

            return (
              <div
                key={chapter.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{chapter.title}</h3>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {chapterLectures.length}{' '}
                      {chapterLectures.length === 1 ? 'lecture' : 'lectures'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openLectureModal(chapter.id, null)}
                      className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Lecture</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openChapterModal(chapter)}
                      aria-label={`Edit ${chapter.title}`}
                      className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-indigo-600"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete({ type: 'chapter', item: chapter })}
                      aria-label={`Delete ${chapter.title}`}
                      className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-600 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {chapterLectures.length === 0 ? (
                  <p className="px-5 py-5 text-sm text-slate-500">
                    No lectures added to this chapter yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {chapterLectures.map((lecture) => (
                      <li
                        key={lecture.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50/50"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <PlayCircle
                            className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {lecture.title}
                            </p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {formatDuration(lecture.durationMinutes)}
                              {lecture.isPreview && ' · Free Preview'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => openLectureModal(chapter.id, lecture)}
                            aria-label={`Edit ${lecture.title}`}
                            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:text-indigo-600"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDelete({ type: 'lecture', item: lecture })
                            }
                            aria-label={`Delete ${lecture.title}`}
                            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Chapter Modal */}
      <Modal
        isOpen={chapterModal.open}
        onClose={() => setChapterModal({ open: false, chapter: null })}
        title={chapterModal.chapter ? 'Edit Chapter' : 'Add Chapter'}
      >
        <form onSubmit={handleSaveChapter} className="space-y-4">
          <div>
            <label htmlFor="chapter-title" className="block text-sm font-medium text-slate-700">
              Chapter Title
            </label>
            <input
              id="chapter-title"
              type="text"
              value={chapterTitle}
              onChange={(e) => setChapterTitle(e.target.value)}
              placeholder="e.g., Chapter 3: Spring Security & JWT"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
            {chapterError && <p className="mt-1 text-xs text-red-600">{chapterError}</p>}
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setChapterModal({ open: false, chapter: null })}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Save Chapter
            </button>
          </div>
        </form>
      </Modal>

      {/* Lecture Modal */}
      <Modal
        isOpen={lectureModal.open}
        onClose={() => setLectureModal({ open: false, chapterId: null, lecture: null })}
        title={lectureModal.lecture ? 'Edit Lecture' : 'Add Lecture'}
      >
        <form onSubmit={handleSaveLecture} className="space-y-4">
          <div>
            <label htmlFor="lecture-title" className="block text-sm font-medium text-slate-700">
              Lecture Title
            </label>
            <input
              id="lecture-title"
              type="text"
              value={lectureForm.title}
              onChange={(e) => setLectureForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Implementing OncePerRequestFilter"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lecture-duration" className="block text-sm font-medium text-slate-700">
                Duration (Minutes)
              </label>
              <input
                id="lecture-duration"
                type="number"
                min="1"
                value={lectureForm.durationMinutes}
                onChange={(e) =>
                  setLectureForm((f) => ({ ...f, durationMinutes: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="lecture-video" className="block text-sm font-medium text-slate-700">
                Video URL
              </label>
              <input
                id="lecture-video"
                type="text"
                value={lectureForm.videoUrl}
                onChange={(e) => setLectureForm((f) => ({ ...f, videoUrl: e.target.value }))}
                placeholder="https://... or demo://..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="lecture-summary" className="block text-sm font-medium text-slate-700">
              Lecture Summary / Key Notes
            </label>
            <textarea
              id="lecture-summary"
              rows={2}
              value={lectureForm.summary}
              onChange={(e) => setLectureForm((f) => ({ ...f, summary: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="lecture-preview"
              type="checkbox"
              checked={lectureForm.isPreview}
              onChange={(e) =>
                setLectureForm((f) => ({ ...f, isPreview: e.target.checked }))
              }
              className="h-4 w-4 rounded border-slate-300 text-indigo-600"
            />
            <label htmlFor="lecture-preview" className="text-sm text-slate-700">
              Enable free preview before enrollment
            </label>
          </div>

          {lectureError && <p className="text-xs text-red-600">{lectureError}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setLectureModal({ open: false, chapterId: null, lecture: null })}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Save Lecture
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title={confirmDelete?.type === 'chapter' ? 'Delete Chapter' : 'Delete Lecture'}
        message={`Are you sure you want to delete "${confirmDelete?.item?.title}"?`}
        confirmLabel="Delete"
        busy={busy}
      />
    </div>
  );
}
