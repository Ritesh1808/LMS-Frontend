import { useMemo, useState } from 'react';
import { Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/DataTable';
import EmptyState from '../../components/common/EmptyState';

function createEmptyQuestion() {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
  };
}

export default function FacultyQuizzesPage() {
  const { user } = useAuth();
  const { courses, users, quizzes, quizAttempts, createQuiz } = useLmsData();
  const { showToast } = useToast();

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );
  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);
  const myQuizzes = useMemo(
    () => quizzes.filter((q) => myCourseIds.has(q.courseId)),
    [quizzes, myCourseIds]
  );
  const myQuizIds = useMemo(() => new Set(myQuizzes.map((q) => q.id)), [myQuizzes]);

  const attemptRows = useMemo(
    () =>
      quizAttempts
        .filter((a) => myQuizIds.has(a.quizId))
        .map((a) => {
          const quiz = myQuizzes.find((q) => q.id === a.quizId);
          const student = users.find((u) => u.id === a.studentId);
          return {
            ...a,
            quizTitle: quiz?.title || '',
            studentName: student?.name || 'Student',
            studentEmail: student?.email || '',
          };
        }),
    [quizAttempts, myQuizIds, myQuizzes, users]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    courseId: myCourses[0]?.id || '',
    title: '',
    durationMinutes: 15,
    questions: [createEmptyQuestion()],
  });
  const [error, setError] = useState('');

  const handleOpenCreate = () => {
    setForm({
      courseId: myCourses[0]?.id || '',
      title: '',
      durationMinutes: 15,
      questions: [createEmptyQuestion()],
    });
    setError('');
    setModalOpen(true);
  };

  const handleQuestionChange = (qIdx, field, value) => {
    setForm((prev) => {
      const next = [...prev.questions];
      next[qIdx] = { ...next[qIdx], [field]: value };
      return { ...prev, questions: next };
    });
  };

  const handleOptionChange = (qIdx, optIdx, value) => {
    setForm((prev) => {
      const next = [...prev.questions];
      const opts = [...next[qIdx].options];
      opts[optIdx] = value;
      next[qIdx] = { ...next[qIdx], options: opts };
      return { ...prev, questions: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.courseId) {
      setError('Select a course.');
      return;
    }
    if (!form.title.trim() || form.title.trim().length < 4) {
      setError('Quiz title must be at least 4 characters.');
      return;
    }
    for (let i = 0; i < form.questions.length; i += 1) {
      const q = form.questions[i];
      if (!q.prompt.trim()) {
        setError(`Question ${i + 1} needs a question prompt.`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setError(`All 4 options are required for Question ${i + 1}.`);
        return;
      }
    }

    await createQuiz(form);
    showToast(`Created quiz "${form.title}".`);
    setModalOpen(false);
  };

  const columns = [
    {
      key: 'studentName',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.studentName}</p>
          <p className="text-xs text-slate-500">{row.studentEmail}</p>
        </div>
      ),
    },
    {
      key: 'quizTitle',
      header: 'Quiz',
      render: (row) => <span className="text-sm text-slate-800">{row.quizTitle}</span>,
    },
    {
      key: 'score',
      header: 'Score',
      align: 'right',
      render: (row) => (
        <span className="font-semibold tabular-nums text-slate-900">
          {row.score}/{row.totalQuestions} ({row.percentage}%)
        </span>
      ),
    },
    {
      key: 'passed',
      header: 'Outcome',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            row.passed ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {row.passed ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Passed
            </>
          ) : (
            <>
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Needs Review
            </>
          )}
        </span>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Date',
      render: (row) => (
        <span className="text-xs font-mono tabular-nums text-slate-500">{row.submittedAt}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Quizzes & Student Results</h2>
          <p className="text-sm text-slate-500">
            Author multiple-choice quizzes for your courses and review student attempt scores.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          disabled={myCourses.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Quiz</span>
        </button>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Course Quizzes ({myQuizzes.length})
        </h3>
        {myQuizzes.length === 0 ? (
          <EmptyState
            title="No quizzes created yet"
            description="Create a multiple-choice quiz to assess student comprehension."
            actionLabel="Create Quiz"
            onAction={handleOpenCreate}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myQuizzes.map((qz) => {
              const course = myCourses.find((c) => c.id === qz.courseId);
              const attempts = quizAttempts.filter((a) => a.quizId === qz.id);
              return (
                <div key={qz.id} className="rounded-xl border border-slate-200 bg-white p-5">
                  <p className="text-xs font-medium text-indigo-700">{course?.title}</p>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900">{qz.title}</h4>
                  <p className="mt-3 text-xs text-slate-500 tabular-nums">
                    {qz.questions.length} question{qz.questions.length === 1 ? '' : 's'} ·{' '}
                    {qz.durationMinutes} min · {attempts.length} attempt
                    {attempts.length === 1 ? '' : 's'}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Student Quiz Responses ({attemptRows.length})
        </h3>
        <DataTable
          columns={columns}
          rows={attemptRows}
          emptyMessage="No student quiz attempts recorded yet."
        />
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Multiple-Choice Quiz"
        subtitle="Add questions and mark the correct answer for automated grading."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="quiz-course" className="block text-sm font-medium text-slate-700">
                Course
              </label>
              <select
                id="quiz-course"
                value={form.courseId}
                onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm"
              >
                {myCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="quiz-duration" className="block text-sm font-medium text-slate-700">
                Duration (min)
              </label>
              <input
                id="quiz-duration"
                type="number"
                min="1"
                value={form.durationMinutes}
                onChange={(e) => setForm((f) => ({ ...f, durationMinutes: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="quiz-title" className="block text-sm font-medium text-slate-700">
              Quiz Title
            </label>
            <input
              id="quiz-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., JPA Relationships & Transactions Assessment"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">
                Questions ({form.questions.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    questions: [...f.questions, createEmptyQuestion()],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Question
              </button>
            </div>

            {form.questions.map((q, qIdx) => (
              <div key={q.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Question {qIdx + 1}
                  </span>
                  {form.questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          questions: f.questions.filter((_, idx) => idx !== qIdx),
                        }))
                      }
                      aria-label={`Remove question ${qIdx + 1}`}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  aria-label={`Question ${qIdx + 1} prompt`}
                  value={q.prompt}
                  onChange={(e) => handleQuestionChange(qIdx, 'prompt', e.target.value)}
                  placeholder="Enter question text..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`correct-${q.id}`}
                        aria-label={`Mark option ${optIdx + 1} as correct for question ${qIdx + 1}`}
                        checked={q.correctIndex === optIdx}
                        onChange={() => handleQuestionChange(qIdx, 'correctIndex', optIdx)}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <input
                        type="text"
                        aria-label={`Question ${qIdx + 1} option ${optIdx + 1}`}
                        value={opt}
                        onChange={(e) => handleOptionChange(qIdx, optIdx, e.target.value)}
                        placeholder={`Option ${optIdx + 1}`}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Publish Quiz
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
