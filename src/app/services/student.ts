import { Injectable } from '@angular/core';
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

    constructor(private http: HttpClient) {}

    // GET: Retrieve students
    getStudents(): Observable<ApiUser[]> {
        return this.http.get<ApiUser[]>(this.apiUrl).pipe(
            timeout(10000)
        );
    }

    // POST: Add student
    addStudent(student: Student): Observable<Student> {
        return this.http.post<Student>(
            this.apiUrl,
            student
        ).pipe(
            timeout(10000)
        );
    }

    // PUT: Update student
    updateStudent(student: Student): Observable<Student> {
        return this.http.put<Student>(
            `${this.apiUrl}/${student.id}`,
            student
        ).pipe(
            timeout(10000)
        );
    }

    // DELETE: Remove student
    deleteStudent(id: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${id}`
        ).pipe(
            timeout(10000)
        );
    }
}