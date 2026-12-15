import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timeout } from 'rxjs';
import { Student } from '../models/student.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private apiUrl = environment.apiUrl;

  // Shared student list used by Students and Dashboard
  private studentList = signal<Student[]>([]);
  students = this.studentList.asReadonly();

  constructor(private http: HttpClient) {}

  // GET: Retrieve all students from our backend
  getStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(this.apiUrl).pipe(
      timeout(10000)
    );
  }

  // POST: Add a student (the server creates the id)
  addStudent(student: Omit<Student, 'id'>): Observable<Student> {
    return this.http.post<Student>(this.apiUrl, student).pipe(
      timeout(10000)
    );
  }

  // PUT: Update an existing student
  updateStudent(student: Student): Observable<Student> {
    return this.http.put<Student>(
      `${this.apiUrl}/${student.id}`,
      student
    ).pipe(
      timeout(10000)
    );
  }

  // DELETE: Delete a student
  deleteStudent(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/${id}`
    ).pipe(
      timeout(10000)
    );
  }

  // Store the students retrieved from the database
  setStudents(students: Student[]): void {
    this.studentList.set(students);
  }

  // Add a student returned by the server (newest first)
  addStudentToList(student: Student): void {
    this.studentList.update(currentStudents => [
      student,
      ...currentStudents
    ]);
  }

  // Replace an updated student in the shared list
  updateStudentInList(updatedStudent: Student): void {
    this.studentList.update(currentStudents =>
      currentStudents.map(student =>
        student.id === updatedStudent.id
          ? updatedStudent
          : student
      )
    );
  }

  // Remove a deleted student from the shared list
  removeStudentFromList(id: number): void {
    this.studentList.update(currentStudents =>
      currentStudents.filter(student => student.id !== id)
    );
  }
}