import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import type { Employee, CreateEmployeeDto, UpdateEmployeeDto } from '../types/employee.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, '..', 'data', 'employees.json');

function ensureDataFile(): void {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
  }
}

function readEmployees(): Employee[] {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  return JSON.parse(raw) as Employee[];
}

function writeEmployees(employees: Employee[]): void {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(employees, null, 2), 'utf-8');
}

export function getAllEmployees(): Employee[] {
  return readEmployees();
}

export function getEmployeeById(id: string): Employee | undefined {
  const employees = readEmployees();
  return employees.find((emp) => emp.id === id);
}

export function createEmployee(data: CreateEmployeeDto): Employee {
  const employees = readEmployees();

  const duplicate = employees.find(
    (emp) => emp.email.toLowerCase() === data.email.toLowerCase()
  );
  if (duplicate) {
    throw new Error(`Employee with email "${data.email}" already exists`);
  }

  const now = new Date().toISOString();
  const employee: Employee = {
    id: uuidv4(),
    name: data.name,
    email: data.email,
    role: data.role,
    department: data.department,
    status: data.status || 'Active',
    createdAt: now,
    updatedAt: now,
  };

  employees.push(employee);
  writeEmployees(employees);
  return employee;
}

export function updateEmployee(id: string, data: UpdateEmployeeDto): Employee {
  const employees = readEmployees();
  const index = employees.findIndex((emp) => emp.id === id);

  if (index === -1) {
    throw new Error(`Employee with id "${id}" not found`);
  }

  if (data.email) {
    const duplicate = employees.find(
      (emp) => emp.email.toLowerCase() === data.email!.toLowerCase() && emp.id !== id
    );
    if (duplicate) {
      throw new Error(`Employee with email "${data.email}" already exists`);
    }
  }

  const updated: Employee = {
    ...employees[index],
    ...data,
    updatedAt: new Date().toISOString(),
  };

  employees[index] = updated;
  writeEmployees(employees);
  return updated;
}

export function deleteEmployee(id: string): boolean {
  const employees = readEmployees();
  const index = employees.findIndex((emp) => emp.id === id);

  if (index === -1) {
    throw new Error(`Employee with id "${id}" not found`);
  }

  employees.splice(index, 1);
  writeEmployees(employees);
  return true;
}

export function clearAllEmployees(): void {
  writeEmployees([]);
}
