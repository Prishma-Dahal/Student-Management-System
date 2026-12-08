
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

    // Shared student list used by both Students and Dashboard
    private studentList = signal<Student[]>([]);
    students = this.studentList.asReadonly();

    // Keeps newly added student IDs unique
    private nextStudentId = 1;

    constructor(private http: HttpClient) {}

    // GET: Retrieve students from the API
    getStudents(): Observable<ApiUser[]> {
        return this.http.get<ApiUser[]>(this.apiUrl).pipe(
            timeout(10000)
        );
    }

    // Store the students retrieved from the API
    setStudents(students: Student[]): void {
        this.studentList.set(students);

        const highestId = students.reduce(
            (highest, student) => Math.max(highest, student.id),
            0
        );

        this.nextStudentId = highestId + 1;
    }

    // Add a student to the shared list with a unique ID
    addStudentToList(student: Student): void {
        const newStudent: Student = {
            ...student,
            id: this.nextStudentId
        };

        this.nextStudentId++;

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
    }

    // POST: Send a new student to the API
    addStudent(student: Student): Observable<Student> {
        return this.http.post<Student>(
            this.apiUrl,
            student
        ).pipe(
            timeout(10000)
        );
    }

    // PUT: Update a student through the API
    updateStudent(student: Student): Observable<Student> {
        return this.http.put<Student>(
            `${this.apiUrl}/${student.id}`,
            student
        ).pipe(
            timeout(10000)
        );
    }

    // DELETE: Remove a student through the API
    deleteStudent(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        ).pipe(
            timeout(10000)
        );
    }
}
