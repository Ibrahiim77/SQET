import type { Employee, CreateEmployeeDto, UpdateEmployeeDto, ApiResponse } from '../types/employee';

const API_BASE = '/api/employees';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data: ApiResponse<T> = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }

  return data.data as T;
}

export const employeeApi = {
  getAll: () => request<Employee[]>(API_BASE),

  getById: (id: string) => request<Employee>(`${API_BASE}/${id}`),

  create: (data: CreateEmployeeDto) =>
    request<Employee>(API_BASE, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateEmployeeDto) =>
    request<Employee>(`${API_BASE}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<null>(`${API_BASE}/${id}`, {
      method: 'DELETE',
    }),

  clearAll: () =>
    request<null>(API_BASE, {
      method: 'DELETE',
    }),
};
