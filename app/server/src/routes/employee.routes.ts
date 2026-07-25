import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse, Employee, CreateEmployeeDto, UpdateEmployeeDto } from '../types/employee.js';
import * as employeeService from '../services/employee.service.js';
import { AppError } from '../middleware/error-handler.js';

const router = Router();

// Validation middleware
function validateCreateEmployee(req: Request, _res: Response, next: NextFunction): void {
  const { name, email, role, department } = req.body;
  const errors: string[] = [];

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errors.push('Name is required');
  }
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    errors.push('Valid email is required');
  }
  if (!role || typeof role !== 'string' || role.trim().length === 0) {
    errors.push('Role is required');
  }
  if (!department || typeof department !== 'string' || department.trim().length === 0) {
    errors.push('Department is required');
  }

  if (errors.length > 0) {
    throw new AppError(errors.join(', '), 400);
  }

  next();
}

// GET /api/employees — List all employees
router.get('/', (_req: Request, res: Response<ApiResponse<Employee[]>>) => {
  const employees = employeeService.getAllEmployees();
  res.json({ success: true, data: employees });
});

// GET /api/employees/:id — Get single employee
router.get('/:id', (req: Request, res: Response<ApiResponse<Employee>>) => {
  const employee = employeeService.getEmployeeById(req.params.id);
  if (!employee) {
    throw new AppError(`Employee with id "${req.params.id}" not found`, 404);
  }
  res.json({ success: true, data: employee });
});

// POST /api/employees — Create new employee
router.post(
  '/',
  validateCreateEmployee,
  (req: Request, res: Response<ApiResponse<Employee>>) => {
    const data: CreateEmployeeDto = {
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      role: req.body.role.trim(),
      department: req.body.department.trim(),
      status: req.body.status || 'Active',
    };

    const employee = employeeService.createEmployee(data);
    res.status(201).json({
      success: true,
      data: employee,
      message: 'Employee created successfully',
    });
  }
);

// PUT /api/employees/:id — Update employee
router.put('/:id', (req: Request, res: Response<ApiResponse<Employee>>) => {
  const data: UpdateEmployeeDto = {};

  if (req.body.name !== undefined) data.name = req.body.name.trim();
  if (req.body.email !== undefined) data.email = req.body.email.trim().toLowerCase();
  if (req.body.role !== undefined) data.role = req.body.role.trim();
  if (req.body.department !== undefined) data.department = req.body.department.trim();
  if (req.body.status !== undefined) data.status = req.body.status;

  const employee = employeeService.updateEmployee(req.params.id, data);
  res.json({
    success: true,
    data: employee,
    message: 'Employee updated successfully',
  });
});

// DELETE /api/employees/:id — Delete employee
router.delete('/:id', (req: Request, res: Response<ApiResponse<null>>) => {
  employeeService.deleteEmployee(req.params.id);
  res.json({
    success: true,
    message: 'Employee deleted successfully',
  });
});

// DELETE /api/employees — Clear all employees (for testing)
router.delete('/', (_req: Request, res: Response<ApiResponse<null>>) => {
  employeeService.clearAllEmployees();
  res.json({
    success: true,
    message: 'All employees deleted',
  });
});

export default router;
