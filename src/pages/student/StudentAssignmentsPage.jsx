import { useMemo, useState } from 'react';
import { Upload, CheckCircle2, Clock, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function StudentAssignmentsPage() {
  const { user } = useAuth();
  const { courses, enrollments, assignments, submissions, submitAssignment } = useLmsData();
  const { showToast } = useToast();

  const enrolledCourseIds = useMemo(
    () =>
      new Set(
        enrollments.filter((e) => e.studentId === user?.id).map((e) => e.courseId)
      ),
    [enrollments, user]
  );

  const myAssignments = useMemo(() => {
    return assignments
      .filter((a) => enrolledCourseIds.has(a.courseId))
      .map((asg) => {
        const course = courses.find((c) => c.id === asg.courseId);
        const submission = submissions.find(
          (s) => s.assignmentId === asg.id && s.studentId === user?.id
        );
        return {
          ...asg,
          courseTitle: course?.title || '',
          submission,
        };
      });
  }, [assignments, enrolledCourseIds, courses, submissions, user]);

  const [activeAssignment, setActiveAssignment] = useState(null);
  const [fileName, setFileName] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openSubmitModal = (asg) => {
    setActiveAssignment(asg);
    setFileName(asg.submission?.fileName || '');
    setNotes(asg.submission?.notes || '');
    setError('');
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fileName.trim()) {
      setError('Select a file or enter the submission archive filename.');
      return;
    }
    setSubmitting(true);
    try {
      await submitAssignment({
        assignmentId: activeAssignment.id,
        fileName,
        notes,
      });
      showToast(`Submitted "${activeAssignment.title}".`);
      setActiveAssignment(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Course Assignments ({myAssignments.length})
        </h2>
        <p className="text-sm text-slate-500">
          Review deadlines, upload deliverables, and check faculty marks and feedback.
        </p>
      </div>

      {myAssignments.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No assignments available"
          description="Assignments for your enrolled courses will appear here once published by faculty."
        />
      ) : (
        <div className="space-y-4">
          {myAssignments.map((asg) => {
            const sub = asg.submission;
            return (
              <article
                key={asg.id}
                className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-indigo-700">{asg.courseTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Due {asg.dueDate}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Max {asg.maxMarks} marks</span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900">{asg.title}</h3>
                    <p className="text-sm text-slate-600">{asg.description}</p>
                  </div>

                  <div className="shrink-0 flex flex-col sm:items-end gap-2">
                    {sub ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${
                          sub.status === 'GRADED' ? 'text-emerald-700' : 'text-blue-700'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {sub.status === 'GRADED'
                          ? `Graded: ${sub.marks}/${asg.maxMarks}`
                          : 'Submitted (Awaiting Review)'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        Pending Submission
                      </span>
                    )}

                    {(!sub || sub.status !== 'GRADED') && (
                      <button
                        type="button"
                        onClick={() => openSubmitModal(asg)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{sub ? 'Resubmit File' : 'Submit Assignment'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {sub && (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/80 p-3.5 text-xs space-y-1">
                    <p className="text-slate-700">
                      Uploaded File: <span className="font-mono font-medium">{sub.fileName}</span>{' '}
                      <span className="text-slate-400">· Submitted {sub.submittedAt}</span>
                    </p>
                    {sub.feedback && (
                      <p className="text-slate-700">
                        <strong className="text-slate-900">Faculty Feedback:</strong> {sub.feedback}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeAssignment)}
        onClose={() => setActiveAssignment(null)}
        title="Submit Assignment"
        subtitle={activeAssignment?.title}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="asg-file-upload" className="block text-sm font-medium text-slate-700">
              Upload Assignment File (.zip, .pdf, .java, .jsx)
            </label>
            <input
              id="asg-file-upload"
              type="file"
              onChange={handleFileInput}
              className="mt-1.5 block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>

          <div>
            <label htmlFor="asg-filename" className="block text-sm font-medium text-slate-700">
              File Name
            </label>
            <input
              id="asg-filename"
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="e.g., spring-boot-lab-submission.zip"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-mono text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="asg-notes" className="block text-sm font-medium text-slate-700">
              Submission Notes (Optional)
            </label>
            <textarea
              id="asg-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Mention implemented endpoints, test instructions, or remarks..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setActiveAssignment(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300"
            >
              {submitting ? 'Submitting...' : 'Submit Work'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
