import { useEffect, useState } from 'react';
import Modal from '../common/Modal';
import { validateUserForm } from '../../utils/lmsCalculations';

export default function UserFormModal({ isOpen, onClose, initialUser, onSubmit }) {
  const isEditing = Boolean(initialUser);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STUDENT',
    status: 'ACTIVE',
    department: '',
    batch: 'PG-DAC Sept 2026',
    phone: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialUser) {
        setForm({
          name: initialUser.name || '',
          email: initialUser.email || '',
          password: '',
          role: initialUser.role || 'STUDENT',
          status: initialUser.status || 'ACTIVE',
          department: initialUser.department || '',
          batch: initialUser.batch || '',
          phone: initialUser.phone || '',
        });
      } else {
        setForm({
          name: '',
          email: '',
          password: 'password123',
          role: 'STUDENT',
          status: 'ACTIVE',
          department: '',
          batch: 'PG-DAC Sept 2026',
          phone: '',
        });
      }
      setErrors({});
    }
  }, [isOpen, initialUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateUserForm(form, isEditing);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...form };
      if (isEditing && !payload.password) {
        delete payload.password;
      }
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setErrors({ email: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit User Account' : 'Add New User'}
      subtitle="Assign user role, access status, and CDAC academic metadata."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="user-name" className="block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <input
            id="user-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g., Meera Joshi"
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="user-email" className="block text-sm font-medium text-slate-700">
            Email Address
          </label>
          <input
            id="user-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="user@cdac.in"
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        {!isEditing && (
          <div>
            <label htmlFor="user-password" className="block text-sm font-medium text-slate-700">
              Initial Password
            </label>
            <input
              id="user-password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="user-role" className="block text-sm font-medium text-slate-700">
              Role
            </label>
            <select
              id="user-role"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="STUDENT">Student</option>
              <option value="FACULTY">Faculty</option>
              <option value="ADMIN">Admin</option>
            </select>
            {errors.role && <p className="mt-1 text-xs text-red-600">{errors.role}</p>}
          </div>

          <div>
            <label htmlFor="user-status" className="block text-sm font-medium text-slate-700">
              Account Status
            </label>
            <select
              id="user-status"
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {form.role === 'STUDENT' ? (
            <div>
              <label htmlFor="user-batch" className="block text-sm font-medium text-slate-700">
                CDAC Batch
              </label>
              <input
                id="user-batch"
                type="text"
                value={form.batch}
                onChange={(e) => setForm((f) => ({ ...f, batch: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          ) : (
            <div>
              <label htmlFor="user-dept" className="block text-sm font-medium text-slate-700">
                Department
              </label>
              <input
                id="user-dept"
                type="text"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g., Enterprise Systems"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          )}

          <div>
            <label htmlFor="user-phone" className="block text-sm font-medium text-slate-700">
              Phone
            </label>
            <input
              id="user-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="+91 98..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:bg-indigo-300"
          >
            {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create User'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
