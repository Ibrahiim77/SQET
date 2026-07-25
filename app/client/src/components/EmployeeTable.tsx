import type { Employee } from '../types/employee';
import { StatusBadge } from './StatusBadge';

interface EmployeeTableProps {
  employees: Employee[];
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

export function EmployeeTable({ employees, onEdit, onDelete }: EmployeeTableProps) {
  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  const avatarColors = [
    'from-primary-500 to-primary-700',
    'from-success-500 to-success-600',
    'from-warning-400 to-warning-500',
    'from-danger-400 to-danger-600',
    'from-primary-400 to-primary-600',
  ];

  function getAvatarColor(name: string): string {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return avatarColors[Math.abs(hash) % avatarColors.length];
  }

  return (
    <div className="glass-card overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full" id="employee-table">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Employee</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Role</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Department</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-surface-500">Added</th>
              <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-surface-500">Actions</th>
            </tr>
          </thead>
          <tbody className="stagger-children">
            {employees.map((emp) => (
              <tr
                key={emp.id}
                className="animate-fade-in border-b border-white/[0.03] transition-colors hover:bg-white/[0.03]"
                data-testid={`employee-row-${emp.id}`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarColor(emp.name)} text-xs font-bold text-white shadow-lg`}>
                      {getInitials(emp.name)}
                    </div>
                    <div>
                      <p className="font-medium text-surface-100" data-testid="employee-name">{emp.name}</p>
                      <p className="text-xs text-surface-500">{emp.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-surface-300">{emp.role}</td>
                <td className="px-6 py-4">
                  <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-medium text-surface-300 border border-white/5">
                    {emp.department}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <StatusBadge status={emp.status} />
                </td>
                <td className="px-6 py-4 text-sm text-surface-500">{formatDate(emp.createdAt)}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(emp)}
                      className="rounded-lg p-2 text-surface-400 transition-all hover:bg-primary-500/10 hover:text-primary-400"
                      aria-label={`Edit ${emp.name}`}
                      data-testid={`edit-button-${emp.id}`}
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                      </svg>
                    </button>
                    <button
                      onClick={() => onDelete(emp)}
                      className="rounded-lg p-2 text-surface-400 transition-all hover:bg-danger-500/10 hover:text-danger-400"
                      aria-label={`Delete ${emp.name}`}
                      data-testid={`delete-button-${emp.id}`}
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-white/5 stagger-children">
        {employees.map((emp) => (
          <div
            key={emp.id}
            className="animate-fade-in p-4 transition-colors hover:bg-white/[0.03]"
            data-testid={`employee-card-${emp.id}`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${getAvatarColor(emp.name)} text-sm font-bold text-white shadow-lg`}>
                  {getInitials(emp.name)}
                </div>
                <div>
                  <p className="font-medium text-surface-100" data-testid="employee-name">{emp.name}</p>
                  <p className="text-xs text-surface-500">{emp.email}</p>
                </div>
              </div>
              <StatusBadge status={emp.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm">
                <span className="text-surface-500">{emp.role}</span>
                <span className="mx-2 text-surface-700">·</span>
                <span className="text-surface-500">{emp.department}</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => onEdit(emp)}
                  className="rounded-lg p-2 text-surface-400 hover:bg-primary-500/10 hover:text-primary-400"
                  aria-label={`Edit ${emp.name}`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                  </svg>
                </button>
                <button
                  onClick={() => onDelete(emp)}
                  className="rounded-lg p-2 text-surface-400 hover:bg-danger-500/10 hover:text-danger-400"
                  aria-label={`Delete ${emp.name}`}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
