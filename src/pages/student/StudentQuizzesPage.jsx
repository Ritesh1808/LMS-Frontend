import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, CheckSquare, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function StudentQuizzesPage() {
  const { user } = useAuth();
  const { courses, enrollments, quizzes, quizAttempts, submitQuizAttempt } = useLmsData();
  const { showToast } = useToast();

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        enrollments.filter((e) => e.studentId === user?.id).map((e) => e.courseId)
      ),
    [enrollments, user]
  );

  const myQuizzes = useMemo(() => {
    return quizzes
      .filter((q) => enrolledCourseIds.has(q.courseId))
      .map((qz) => {
        const course = courses.find((c) => c.id === qz.courseId);
        const latestAttempt = quizAttempts.find(
          (qa) => qa.quizId === qz.id && qa.studentId === user?.id
        );
        return {
          ...qz,
          courseTitle: course?.title || '',
          latestAttempt,
        };
      });
  }, [quizzes, enrolledCourseIds, courses, quizAttempts, user]);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [resultAttempt, setResultAttempt] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const startQuiz = (quiz) => {
    setActiveQuiz(quiz);
    setAnswers({});
    setResultAttempt(null);
    setError('');
  };

  const handleSubmitQuiz = async (e) => {
    e.preventDefault();
    const unanswered = activeQuiz.questions.some(
      (q) => answers[q.id] === undefined
    );
    if (unanswered) {
      setError('Please answer every question before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const attempt = await submitQuizAttempt(activeQuiz.id, answers);
      setResultAttempt(attempt);
      showToast(`Quiz submitted! Score: ${attempt.score}/${attempt.totalQuestions}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Available Quizzes ({myQuizzes.length})
        </h2>
        <p className="text-sm text-slate-500">
          Attempt course assessments and review instant automated scores.
        </p>
      </div>

      {myQuizzes.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No quizzes available"
          description="Quizzes for your enrolled courses will appear here when created by faculty."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {myQuizzes.map((qz) => (
            <article
              key={qz.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-medium text-indigo-700">{qz.courseTitle}</p>
                <h3 className="mt-1 text-base font-semibold text-slate-900">{qz.title}</h3>
                <p className="mt-2 text-xs text-slate-500 tabular-nums">
                  {qz.questions.length} question{qz.questions.length === 1 ? '' : 's'} ·{' '}
                  {qz.durationMinutes} min
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4 space-y-3">
                {qz.latestAttempt ? (
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        qz.latestAttempt.passed ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {qz.latestAttempt.passed ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4" aria-hidden="true" />
                      )}
                      {qz.latestAttempt.passed ? 'Passed' : 'Needs Review'}
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {qz.latestAttempt.score}/{qz.latestAttempt.totalQuestions} (
                      {qz.latestAttempt.percentage}%)
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Not attempted yet</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => startQuiz(qz)}
                  className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  {qz.latestAttempt ? 'Retake Quiz' : 'Attempt Quiz'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeQuiz)}
        onClose={() => setActiveQuiz(null)}
        title={activeQuiz?.title || ''}
        subtitle={
          activeQuiz
            ? `${activeQuiz.courseTitle} · ${activeQuiz.questions.length} questions`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {activeQuiz && resultAttempt ? (
          <div className="space-y-5">
            <div
              className={`rounded-xl border p-5 text-center ${
                resultAttempt.passed
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <p className="text-xs font-semibold text-slate-600">Quiz Result</p>
              <p className="mt-1 text-3xl font-bold text-slate-900 tabular-nums">
                {resultAttempt.score} / {resultAttempt.totalQuestions} ({resultAttempt.percentage}%)
              </p>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {resultAttempt.passed
                  ? 'Passed! Strong understanding of module concepts.'
                  : 'Score below 60%. Review the course lectures and try again.'}
              </p>
            </div>

            <div className="space-y-3">
              {activeQuiz.questions.map((q, idx) => {
                const chosen = resultAttempt.answers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={q.id} className="rounded-lg border border-slate-200 p-4 text-sm">
                    <p className="font-medium text-slate-900">
                      {idx + 1}. {q.prompt}
                    </p>
                    <p className="mt-2 text-xs text-slate-600">
                      Your answer:{' '}
                      <span
                        className={`font-semibold ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {q.options[chosen]}
                      </span>
                    </p>
                    {!isCorrect && (
                      <p className="mt-1 text-xs text-emerald-700">
                        Correct answer: <span className="font-semibold">{q.options[q.correctIndex]}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Done
              </button>
            </div>
          </div>
        ) : activeQuiz ? (
          <form onSubmit={handleSubmitQuiz} className="space-y-5">
            {activeQuiz.questions.map((q, qIdx) => (
              <fieldset
                key={q.id}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
              >
                <legend className="px-1 text-sm font-semibold text-slate-900">
                  {qIdx + 1}. {q.prompt}
                </legend>
                <div className="space-y-2 pt-1">
                  {q.options.map((opt, optIdx) => (
                    <label
                      key={optIdx}
                      className={`flex items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                        answers[q.id] === optIdx
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-900 font-medium'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`attempt-${q.id}`}
                        checked={answers[q.id] === optIdx}
                        onChange={() => {
                          setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                          setError('');
                        }}
                        className="h-4 w-4 text-indigo-600"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setActiveQuiz(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300"
              >
                {submitting ? 'Grading...' : 'Submit Answers'}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
