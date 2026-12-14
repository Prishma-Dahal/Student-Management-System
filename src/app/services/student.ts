
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { Student } from '../models/student.model';
import { environment } from '../../environments/environment';

interface ApiUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: {
    name?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private apiUrl = environment.apiUrl;

  // Shared student list
  private studentList = signal<Student[]>([]);
  students = this.studentList.asReadonly();

  // Unique ID for newly added students
  private nextStudentId = 1;

  // Track students created locally
  private localStudentIds = new Set<number>();

  constructor(private http: HttpClient) {}

  // GET: Retrieve students from API
  getStudents(): Observable<ApiUser[]> {
    return this.http.get<ApiUser[]>(this.apiUrl).pipe(
      timeout(10000)
    );
  }

  // Store students retrieved from API
  setStudents(students: Student[]): void {
    this.studentList.set(students);

    const highestId = students.reduce(
      (highest, student) => Math.max(highest, student.id),
      0
    );

    this.nextStudentId = highestId + 1;
    this.localStudentIds.clear();
  }

  // Check whether a student was added locally
  isLocallyAdded(id: number): boolean {
    return this.localStudentIds.has(id);
  }

  // Add a student with a unique local ID
  addStudentToList(student: Student): void {
    const newStudent: Student = {
      ...student,
      id: this.nextStudentId
    };

    this.nextStudentId++;

    this.localStudentIds.add(newStudent.id);

    this.studentList.update(currentStudents => [
      ...currentStudents,
      newStudent
    ]);
  }

  // Update a student in the shared list
  updateStudentInList(updatedStudent: Student): void {
    this.studentList.update(currentStudents =>
      currentStudents.map(student =>
        student.id === updatedStudent.id
          ? updatedStudent
          : student
      )
    );
  }

  // Remove a student from the shared list
  removeStudentFromList(id: number): void {
    this.studentList.update(currentStudents =>
      currentStudents.filter(student => student.id !== id)
    );

    this.localStudentIds.delete(id);
  }

  // POST: Add a student through the API
  addStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(
      this.apiUrl,
      student
    ).pipe(
      timeout(10000)
    );
  }

  // PUT: Update an existing API student
  updateStudent(student: Student): Observable<Student> {
    return this.http.put<Student>(
      `${this.apiUrl}/${student.id}`,
      student
    ).pipe(
      timeout(10000)
    );
  }

  // DELETE: Delete an existing API student
  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    ).pipe(
      timeout(10000)
    );
  }
}
