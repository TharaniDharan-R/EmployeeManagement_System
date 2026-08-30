import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Employee } from '../../models/employee';
import { EmployeeService } from '../../services/employee';

@Component({
  selector: 'app-employee-list',
  imports: [FormsModule, NgIf],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeList implements OnInit {

  employees = signal<Employee[]>([]);

  searchText = '';
  selectedDepartment = '';
selectedStatus = '';

  filteredEmployees = signal<Employee[]>([]);
  totalEmployees = signal(0);
activeEmployees = signal(0);
inactiveEmployees = signal(0);

  newEmployee: Employee = {
    employee_id: '',
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    salary: 0,
    joining_date: '',
    status: 'Active'
  };

   editingEmployeeId: string | null = null;
   selectedEmployee: Employee | null = null;

  constructor(private employeeService: EmployeeService) {}

  ngOnInit(): void {

    console.log('EmployeeList initialized in browser');

    this.employeeService.getEmployees().subscribe({

      next: (data) => {

        console.log('DATA RECEIVED IN BROWSER:', data);

        this.employees.set(data);
        this.filteredEmployees.set(data);
        this.updateDashboard(data);

        console.log('EMPLOYEES ARRAY:', this.employees());
        console.log('EMPLOYEE COUNT:', this.employees().length);
      },

      error: (error) => {
        console.error('Error fetching employees:', error);
      }

    });
  }
  searchEmployees(): void {

  const search = this.searchText.toLowerCase().trim();

  const filtered = this.employees().filter(employee => {

    const matchesSearch =
      employee.employee_id.toLowerCase().includes(search) ||
      employee.name.toLowerCase().includes(search) ||
      employee.email.toLowerCase().includes(search) ||
      employee.department.toLowerCase().includes(search) ||
      employee.designation.toLowerCase().includes(search);

    const matchesDepartment =
      !this.selectedDepartment ||
      employee.department === this.selectedDepartment;

    const matchesStatus =
      !this.selectedStatus ||
      employee.status === this.selectedStatus;

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  this.filteredEmployees.set(filtered);
}

updateDashboard(employees: Employee[]): void {

  this.totalEmployees.set(employees.length);

  this.activeEmployees.set(
    employees.filter(employee => employee.status === 'Active').length
  );

  this.inactiveEmployees.set(
    employees.filter(employee => employee.status === 'Inactive').length
  );
}

  addEmployee(): void {

    this.employeeService.createEmployee(this.newEmployee).subscribe({

      next: (data) => {

        console.log('Employee added:', data);

        this.employees.update(employees => [...employees, data]);
        this.filteredEmployees.set(this.employees());
        this.updateDashboard(this.employees());
        this.newEmployee = {
          employee_id: '',
          name: '',
          email: '',
          phone: '',
          department: '',
          designation: '',
          salary: 0,
          joining_date: '',
          status: 'Active'
        };

      },

      error: (error) => {
        console.error('Error adding employee:', error);
      }

    });

  }
  editEmployee(employee: Employee): void {

  this.editingEmployeeId = employee.employee_id;

  this.newEmployee = {
    ...employee
  };

}
viewEmployee(employee: Employee): void {
  this.selectedEmployee = employee;
}
updateEmployee(): void {

  if (!this.editingEmployeeId) {
    return;
  }

  this.employeeService
    .updateEmployee(this.editingEmployeeId, this.newEmployee)
    .subscribe({

      next: (data) => {

        console.log('Employee updated:', data);

        this.employeeService.getEmployees().subscribe({
          next: (employees) => {
            this.employees.set(employees);
          },

          error: (error) => {
            console.error('Error refreshing employees:', error);
          }
        });

        this.editingEmployeeId = null;

        this.newEmployee = {
          employee_id: '',
          name: '',
          email: '',
          phone: '',
          department: '',
          designation: '',
          salary: 0,
          joining_date: '',
          status: 'Active'
        };

      },

      error: (error) => {
        console.error('Error updating employee:', error);
      }

    });
}
deleteEmployee(employeeId: string): void {

  const confirmed = confirm(
    'Are you sure you want to delete this employee?'
  );

  if (!confirmed) {
    return;
  }

  this.employeeService.deleteEmployee(employeeId).subscribe({

    next: (data) => {

      console.log('Employee deleted:', data);

      this.employees.update(employees =>
        employees.filter(employee => employee.employee_id !== employeeId)
      );

      this.filteredEmployees.update(employees =>
        employees.filter(employee => employee.employee_id !== employeeId)
      );
      this.updateDashboard(this.employees());

    },

    error: (error) => {
      console.error('Error deleting employee:', error);
    }

  });
}
}