import { useState, useEffect } from 'react';
import type { Employee, CreateEmployeeDto } from '../types/employee';
import { Button } from './Button';

interface EmployeeFormProps {
  employee?: Employee | null;
  onSubmit: (data: CreateEmployeeDto) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Human Resources', 'Finance', 'Operations', 'Support'];

export function EmployeeForm({ employee, onSubmit, onCancel, loading = false }: EmployeeFormProps) {
  const [formData, setFormData] = useState<CreateEmployeeDto>({
    name: '',
    email: '',
    role: '',
    department: '',
    status: 'Active',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (employee) {
      setFormData({
        name: employee.name,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        status: employee.status,
      });
    }
  }, [employee]);

  function validate(): boolean {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (!formData.role.trim()) newErrors.role = 'Role is required';
    if (!formData.department) newErrors.department = 'Department is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(formData);
  }

  function updateField(field: keyof CreateEmployeeDto, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  const inputClass = (field: string) =>
    `w-full rounded-xl border bg-white/5 px-4 py-2.5 text-sm text-surface-200 placeholder-surface-500 outline-none transition-all focus:ring-2 ${
      errors[field]
        ? 'border-danger-500/50 focus:border-danger-500 focus:ring-danger-500/20'
        : 'border-white/10 focus:border-primary-500/50 focus:ring-primary-500/20'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" id="employee-form">
      {/* Name */}
      <div>
        <label htmlFor="employee-name" className="mb-1.5 block text-sm font-medium text-surface-300">
          Full Name
        </label>
        <input
          id="employee-name"
          type="text"
          value={formData.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="John Doe"
          className={inputClass('name')}
        />
        {errors.name && <p className="mt-1 text-xs text-danger-400">{errors.name}</p>}
      </div>

      {/* Email */}
      <div>
        <label htmlFor="employee-email" className="mb-1.5 block text-sm font-medium text-surface-300">
          Email Address
        </label>
        <input
          id="employee-email"
          type="email"
          value={formData.email}
          onChange={(e) => updateField('email', e.target.value)}
          placeholder="john@company.com"
          className={inputClass('email')}
        />
        {errors.email && <p className="mt-1 text-xs text-danger-400">{errors.email}</p>}
      </div>

      {/* Role */}
      <div>
        <label htmlFor="employee-role" className="mb-1.5 block text-sm font-medium text-surface-300">
          Role / Position
        </label>
        <input
          id="employee-role"
          type="text"
          value={formData.role}
          onChange={(e) => updateField('role', e.target.value)}
          placeholder="Senior Developer"
          className={inputClass('role')}
        />
        {errors.role && <p className="mt-1 text-xs text-danger-400">{errors.role}</p>}
      </div>

      {/* Department */}
      <div>
        <label htmlFor="employee-department" className="mb-1.5 block text-sm font-medium text-surface-300">
          Department
        </label>
        <select
          id="employee-department"
          value={formData.department}
          onChange={(e) => updateField('department', e.target.value)}
          className={inputClass('department')}
        >
          <option value="">Select department</option>
          {DEPARTMENTS.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
        {errors.department && <p className="mt-1 text-xs text-danger-400">{errors.department}</p>}
      </div>

      {/* Status */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-surface-300">Status</label>
        <div className="flex gap-3">
          {(['Active', 'Inactive'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => updateField('status', status)}
              className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                formData.status === status
                  ? status === 'Active'
                    ? 'border-success-500/40 bg-success-500/10 text-success-400'
                    : 'border-surface-500/40 bg-surface-500/10 text-surface-400'
                  : 'border-white/10 bg-white/5 text-surface-500 hover:bg-white/8'
              }`}
              id={`status-${status.toLowerCase()}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t border-white/5 pt-5">
        <Button variant="secondary" type="button" onClick={onCancel} id="form-cancel-button">
          Cancel
        </Button>
        <Button type="submit" loading={loading} id="form-submit-button">
          {employee ? 'Save Changes' : 'Add Employee'}
        </Button>
      </div>
    </form>
  );
}
