import { useMemo, useState } from 'react';
import { Plus, FileCheck2, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLmsData } from '../../context/LmsDataContext';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/DataTable';
import EmptyState from '../../components/common/EmptyState';

export default function FacultyAssignmentsPage() {
  const { user } = useAuth();
  const {
    courses,
    users,
    assignments,
    submissions,
    createAssignment,
    gradeSubmission,
  } = useLmsData();
  const { showToast } = useToast();

  const myCourses = useMemo(
    () => courses.filter((c) => c.educatorId === user?.id),
    [courses, user]
  );
  const myCourseIds = useMemo(() => new Set(myCourses.map((c) => c.id)), [myCourses]);

  const myAssignments = useMemo(
    () => assignments.filter((a) => myCourseIds.has(a.courseId)),
    [assignments, myCourseIds]
  );

  const myAssignmentIds = useMemo(
    () => new Set(myAssignments.map((a) => a.id)),
    [myAssignments]
  );

  const mySubmissions = useMemo(
    () =>
      submissions
        .filter((s) => myAssignmentIds.has(s.assignmentId))
        .map((s) => {
          const asg = myAssignments.find((a) => a.id === s.assignmentId);
          const student = users.find((u) => u.id === s.studentId);
          const course = myCourses.find((c) => c.id === asg?.courseId);
          return {
            ...s,
            assignmentTitle: asg?.title || '',
            maxMarks: asg?.maxMarks || 100,
            studentName: student?.name || 'Student',
            courseTitle: course?.title || '',
          };
        }),
    [submissions, myAssignmentIds, myAssignments, users, myCourses]
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [asgForm, setAsgForm] = useState({
    courseId: myCourses[0]?.id || '',
    title: '',
    description: '',
    dueDate: '2026-12-30',
    maxMarks: 100,
  });
  const [asgError, setAsgError] = useState('');

  const [gradingRow, setGradingRow] = useState(null);
  const [gradeForm, setGradeForm] = useState({ marks: 0, feedback: '' });
  const [gradeError, setGradeError] = useState('');

  const handleOpenCreate = () => {
    setAsgForm({
      courseId: myCourses[0]?.id || '',
      title: '',
      description: '',
      dueDate: '2026-12-30',
      maxMarks: 100,
    });
    setAsgError('');
    setCreateOpen(true);
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!asgForm.courseId) {
      setAsgError('Select a course.');
      return;
    }
    if (!asgForm.title.trim() || asgForm.title.trim().length < 4) {
      setAsgError('Assignment title must be at least 4 characters.');
      return;
    }
    if (!asgForm.description.trim() || asgForm.description.trim().length < 10) {
      setAsgError('Provide brief instructions (at least 10 characters).');
      return;
    }
    await createAssignment(asgForm);
    showToast('Assignment published to enrolled students.');
    setCreateOpen(false);
  };

  const handleOpenGrade = (row) => {
    setGradingRow(row);
    setGradeForm({
      marks: row.marks ?? Math.round(row.maxMarks * 0.8),
      feedback: row.feedback || '',
    });
    setGradeError('');
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    const numeric = Number(gradeForm.marks);
    if (Number.isNaN(numeric) || numeric < 0 || numeric > gradingRow.maxMarks) {
      setGradeError(`Marks must be between 0 and ${gradingRow.maxMarks}.`);
      return;
    }
    await gradeSubmission(gradingRow.id, gradeForm);
    showToast(`Graded ${gradingRow.studentName}'s submission.`);
    setGradingRow(null);
  };

  const columns = [
    {
      key: 'studentName',
      header: 'Student',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.studentName}</p>
          <p className="text-xs text-slate-500">{row.courseTitle}</p>
        </div>
      ),
    },
    {
      key: 'assignmentTitle',
      header: 'Assignment',
      render: (row) => (
        <div>
          <p className="text-sm font-medium text-slate-800">{row.assignmentTitle}</p>
          <p className="text-xs font-mono text-slate-500">{row.fileName}</p>
        </div>
      ),
    },
    {
      key: 'submittedAt',
      header: 'Submitted',
      render: (row) => (
        <span className="text-xs font-mono tabular-nums text-slate-500">{row.submittedAt}</span>
      ),
    },
    {
      key: 'status',
      header: 'Evaluation',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums ${
            row.status === 'GRADED' ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          {row.status === 'GRADED' ? (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {`Graded (${row.marks}/${row.maxMarks})`}
            </>
          ) : (
            <>
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Pending Review
            </>
          )}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleOpenGrade(row)}
          className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 whitespace-nowrap"
        >
          {row.status === 'GRADED' ? 'Update Grade' : 'Review & Grade'}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Assignments & Submissions
          </h2>
          <p className="text-sm text-slate-500">
            Create course assignments, review uploaded student work, and assign marks and feedback.
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          disabled={myCourses.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create Assignment</span>
        </button>
      </div>

      <section>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Published Assignments ({myAssignments.length})
        </h3>
        {myAssignments.length === 0 ? (
          <EmptyState
            icon={FileCheck2}
            title="No assignments published yet"
            description="Create an assignment for one of your courses to collect student submissions."
            actionLabel="Create Assignment"
            onAction={handleOpenCreate}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {myAssignments.map((asg) => {
              const course = myCourses.find((c) => c.id === asg.courseId);
              const subCount = submissions.filter((s) => s.assignmentId === asg.id).length;
              return (
                <div
                  key={asg.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-indigo-700">{course?.title}</p>
                    <h4 className="mt-1 text-sm font-semibold text-slate-900">{asg.title}</h4>
                    <p className="mt-1.5 text-xs text-slate-600 line-clamp-2">
                      {asg.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                    <span>Due {asg.dueDate}</span>
                    <span>
                      Max {asg.maxMarks} · {subCount} submission{subCount === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h3 className="text-sm font-semibold text-slate-700 mb-3">
          Student Submissions ({mySubmissions.length})
        </h3>
        <DataTable
          columns={columns}
          rows={mySubmissions}
          emptyMessage="No student submissions received yet."
        />
      </section>

      {/* Create Assignment Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Course Assignment"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label htmlFor="asg-course" className="block text-sm font-medium text-slate-700">
              Course
            </label>
            <select
              id="asg-course"
              value={asgForm.courseId}
              onChange={(e) => setAsgForm((f) => ({ ...f, courseId: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900"
            >
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="asg-title" className="block text-sm font-medium text-slate-700">
              Assignment Title
            </label>
            <input
              id="asg-title"
              type="text"
              value={asgForm.title}
              onChange={(e) => setAsgForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Spring Security Filter Chain Lab"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="asg-desc" className="block text-sm font-medium text-slate-700">
              Instructions
            </label>
            <textarea
              id="asg-desc"
              rows={3}
              value={asgForm.description}
              onChange={(e) => setAsgForm((f) => ({ ...f, description: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="asg-due" className="block text-sm font-medium text-slate-700">
                Due Date
              </label>
              <input
                id="asg-due"
                type="date"
                value={asgForm.dueDate}
                onChange={(e) => setAsgForm((f) => ({ ...f, dueDate: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="asg-marks" className="block text-sm font-medium text-slate-700">
                Max Marks
              </label>
              <input
                id="asg-marks"
                type="number"
                min="1"
                value={asgForm.maxMarks}
                onChange={(e) => setAsgForm((f) => ({ ...f, maxMarks: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900"
              />
            </div>
          </div>

          {asgError && <p className="text-xs text-red-600">{asgError}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        isOpen={Boolean(gradingRow)}
        onClose={() => setGradingRow(null)}
        title={gradingRow ? `Review Submission · ${gradingRow.studentName}` : ''}
        subtitle={gradingRow ? gradingRow.assignmentTitle : ''}
      >
        {gradingRow && (
          <form onSubmit={handleGradeSubmit} className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
              <p className="font-medium text-slate-800">
                Submitted File: <span className="font-mono">{gradingRow.fileName}</span>
              </p>
              {gradingRow.notes && (
                <p className="text-slate-600">Student Notes: {gradingRow.notes}</p>
              )}
            </div>

            <div>
              <label htmlFor="grade-marks" className="block text-sm font-medium text-slate-700">
                Marks (out of {gradingRow.maxMarks})
              </label>
              <input
                id="grade-marks"
                type="number"
                min="0"
                max={gradingRow.maxMarks}
                value={gradeForm.marks}
                onChange={(e) => setGradeForm((f) => ({ ...f, marks: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm tabular-nums text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="grade-feedback" className="block text-sm font-medium text-slate-700">
                Faculty Feedback
              </label>
              <textarea
                id="grade-feedback"
                rows={3}
                value={gradeForm.feedback}
                onChange={(e) => setGradeForm((f) => ({ ...f, feedback: e.target.value }))}
                placeholder="Provide constructive evaluation notes..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900"
              />
            </div>

            {gradeError && <p className="text-xs text-red-600">{gradeError}</p>}

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setGradingRow(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Save Evaluation
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
