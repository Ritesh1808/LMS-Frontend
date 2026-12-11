import { useMemo, useState } from 'react';
import { UserPlus, Edit2, Trash2, CheckCircle2, Ban } from 'lucide-react';
import { useLmsData } from '../../context/LmsDataContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { filterUsers } from '../../utils/lmsCalculations';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import UserFormModal from '../../components/forms/UserFormModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function AdminUsersPage() {
  const { users, createUser, updateUser, deleteUser } = useLmsData();
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [busy, setBusy] = useState(false);

  const filteredUsers = useMemo(
    () => filterUsers(users, { search, role: roleFilter, status: statusFilter }),
    [users, search, roleFilter, statusFilter]
  );

  const handleSaveUser = async (payload) => {
    if (editingUser) {
      await updateUser(editingUser.id, payload);
      showToast(`Updated account for ${payload.name}.`);
    } else {
      await createUser(payload);
      showToast(`Created ${payload.role.toLowerCase()} account for ${payload.name}.`);
    }
  };

  const handleToggleStatus = async (target) => {
    if (target.id === currentUser?.id) {
      showToast('You cannot deactivate your own active admin session.', 'error');
      return;
    }
    const nextStatus = target.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await updateUser(target.id, { status: nextStatus });
    showToast(
      `${target.name} is now ${nextStatus === 'ACTIVE' ? 'Active' : 'Inactive'}.`
    );
  };

  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setBusy(true);
    try {
      await deleteUser(deletingUser.id);
      showToast(`Removed user ${deletingUser.name}.`);
      setDeletingUser(null);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'User',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (row) => (
        <span className="text-xs font-semibold text-slate-700">
          {row.role}
        </span>
      ),
    },
    {
      key: 'detail',
      header: 'Batch / Department',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {row.role === 'STUDENT' ? row.batch || 'CDAC Batch' : row.department || 'CDAC Staff'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            row.status === 'ACTIVE' ? 'text-emerald-700' : 'text-red-700'
          }`}
        >
          {row.status === 'ACTIVE' ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Ban className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {row.status === 'ACTIVE' ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      render: (row) => <span className="text-xs font-mono tabular-nums text-slate-500">{row.joinedAt}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => handleToggleStatus(row)}
            disabled={row.id === currentUser?.id}
            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
          >
            {row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingUser(row);
              setModalOpen(true);
            }}
            aria-label={`Edit ${row.name}`}
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeletingUser(row)}
            disabled={row.id === currentUser?.id}
            aria-label={`Delete ${row.name}`}
            className="rounded-md border border-slate-200 p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Portal Users ({filteredUsers.length})</h2>
          <p className="text-sm text-slate-500">
            Create accounts, assign roles, and manage access across Admin, Faculty, and Students.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>Add User</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by name, email, batch, or department..."
          ariaLabel="Search users"
        />

        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1">
          {['ALL', 'ADMIN', 'FACULTY', 'STUDENT'].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                roleFilter === role
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {role === 'ALL' ? 'All Roles' : role}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active Only</option>
          <option value="INACTIVE">Inactive Only</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        rows={filteredUsers}
        emptyMessage="No users match the selected search or filters."
      />

      <UserFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialUser={editingUser}
        onSubmit={handleSaveUser}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User Account"
        message={`Are you sure you want to permanently remove ${deletingUser?.name}? Their enrollments and submissions will also be removed.`}
        confirmLabel="Delete User"
        busy={busy}
      />
    </div>
  );
}
