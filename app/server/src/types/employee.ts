export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeDto {
  name: string;
  email: string;
  role: string;
  department: string;
  status?: 'Active' | 'Inactive';
}

export interface UpdateEmployeeDto {
  name?: string;
  email?: string;
  role?: string;
  department?: string;
  status?: 'Active' | 'Inactive';
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
