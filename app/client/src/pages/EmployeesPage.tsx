import { useState, useMemo } from 'react';
import type { Employee, CreateEmployeeDto } from '../types/employee';
import { useEmployees } from '../hooks/useEmployees';
import { EmployeeTable } from '../components/EmployeeTable';
import { EmployeeForm } from '../components/EmployeeForm';
import { SearchBar } from '../components/SearchBar';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Spinner } from '../components/Spinner';
import { Button } from '../components/Button';
import { showToast } from '../components/Toast';

export function EmployeesPage() {
  const { employees, loading, error, createEmployee, updateEmployee, deleteEmployee, fetchEmployees } = useEmployees();
  const [search, setSearch] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const departments = useMemo(
    () => [...new Set(employees.map((e) => e.department))].sort(),
    [employees]
  );

  const filtered = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        !search ||
        emp.name.toLowerCase().includes(search.toLowerCase()) ||
        emp.email.toLowerCase().includes(search.toLowerCase()) ||
        emp.role.toLowerCase().includes(search.toLowerCase());
      const matchesDept = !filterDepartment || emp.department === filterDepartment;
      const matchesStatus = !filterStatus || emp.status === filterStatus;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, filterDepartment, filterStatus]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter((e) => e.status === 'Active').length,
    inactive: employees.filter((e) => e.status === 'Inactive').length,
    departments: new Set(employees.map((e) => e.department)).size,
  }), [employees]);

  function openCreateForm() {
    setEditingEmployee(null);
    setShowForm(true);
  }

  function openEditForm(emp: Employee) {
    setEditingEmployee(emp);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingEmployee(null);
  }

  async function handleFormSubmit(data: CreateEmployeeDto) {
    setFormLoading(true);
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, data);
        showToast(`${data.name} updated successfully`);
      } else {
        await createEmployee(data);
        showToast(`${data.name} added successfully`);
      }
      closeForm();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Operation failed', 'error');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete() {
    if (!deletingEmployee) return;
    setDeleteLoading(true);
    try {
      await deleteEmployee(deletingEmployee.id);
      showToast(`${deletingEmployee.name} removed`, 'info');
      setDeletingEmployee(null);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass sticky top-0 z-40 border-b border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-lg shadow-primary-600/25">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-surface-100">Employee Hub</h1>
                <p className="hidden sm:block text-xs text-surface-500">Management System</p>
              </div>
            </div>
            <Button onClick={openCreateForm} id="add-employee-button">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              <span className="hidden sm:inline">Add Employee</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        {employees.length > 0 && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4 animate-fade-in">
            {[
              { label: 'Total', value: stats.total, icon: '👥', color: 'primary' },
              { label: 'Active', value: stats.active, icon: '✅', color: 'success' },
              { label: 'Inactive', value: stats.inactive, icon: '⏸️', color: 'surface' },
              { label: 'Departments', value: stats.departments, icon: '🏢', color: 'warning' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{stat.icon}</span>
                  <div>
                    <p className="text-2xl font-bold text-surface-100">{stat.value}</p>
                    <p className="text-xs text-surface-500">{stat.label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Search & Filters */}
        {employees.length > 0 && (
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center animate-fade-in">
            <div className="flex-1">
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <div className="flex gap-3">
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-surface-300 outline-none transition-all focus:border-primary-500/50"
                id="filter-department"
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-surface-300 outline-none transition-all focus:border-primary-500/50"
                id="filter-status"
              >
                <option value="">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <Spinner />
        ) : error ? (
          <div className="glass-card animate-fade-in p-8 text-center">
            <p className="mb-4 text-danger-400">{error}</p>
            <Button variant="secondary" onClick={fetchEmployees}>Retry</Button>
          </div>
        ) : employees.length === 0 ? (
          <EmptyState onAdd={openCreateForm} />
        ) : filtered.length === 0 ? (
          <div className="glass-card animate-fade-in p-12 text-center">
            <p className="text-surface-400">No employees match your search criteria</p>
            <button
              className="mt-3 text-sm text-primary-400 hover:text-primary-300 transition-colors"
              onClick={() => { setSearch(''); setFilterDepartment(''); setFilterStatus(''); }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-sm text-surface-500">
                Showing {filtered.length} of {employees.length} employees
              </p>
            </div>
            <EmployeeTable
              employees={filtered}
              onEdit={openEditForm}
              onDelete={setDeletingEmployee}
            />
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
      >
        <EmployeeForm
          employee={editingEmployee}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
          loading={formLoading}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!deletingEmployee}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleDelete}
        title="Delete Employee"
        message={`Are you sure you want to delete "${deletingEmployee?.name}"? This action cannot be undone.`}
        loading={deleteLoading}
      />
    </div>
  );
}
