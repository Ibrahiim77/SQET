import { useState, useEffect, useCallback } from 'react';
import type { Employee, CreateEmployeeDto, UpdateEmployeeDto } from '../types/employee';
import { employeeApi } from '../services/api';

interface UseEmployeesReturn {
  employees: Employee[];
  loading: boolean;
  error: string | null;
  fetchEmployees: () => Promise<void>;
  createEmployee: (data: CreateEmployeeDto) => Promise<Employee>;
  updateEmployee: (id: string, data: UpdateEmployeeDto) => Promise<Employee>;
  deleteEmployee: (id: string) => Promise<void>;
}

export function useEmployees(): UseEmployeesReturn {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await employeeApi.getAll();
      setEmployees(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch employees');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const createEmployee = useCallback(async (data: CreateEmployeeDto): Promise<Employee> => {
    const employee = await employeeApi.create(data);
    setEmployees((prev) => [...prev, employee]);
    return employee;
  }, []);

  const updateEmployee = useCallback(async (id: string, data: UpdateEmployeeDto): Promise<Employee> => {
    const updated = await employeeApi.update(id, data);
    setEmployees((prev) => prev.map((emp) => (emp.id === id ? updated : emp)));
    return updated;
  }, []);

  const deleteEmployee = useCallback(async (id: string): Promise<void> => {
    await employeeApi.delete(id);
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  }, []);

  return {
    employees,
    loading,
    error,
    fetchEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
  };
}
