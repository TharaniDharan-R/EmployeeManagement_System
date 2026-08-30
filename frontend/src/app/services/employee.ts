import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Employee } from '../models/employee';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

  private apiUrl = 'http://127.0.0.1:8000/employees';

  constructor(private http: HttpClient) {}

  getEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }
  createEmployee(employee: Employee): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, employee);
  }
  updateEmployee(employeeId: string, employee: Employee): Observable<any> {
  return this.http.put(
    `${this.apiUrl}/${employeeId}`,
    employee
  );
}
deleteEmployee(employeeId: string): Observable<any> {
  return this.http.delete(
    `${this.apiUrl}/${employeeId}`
  );
}
}