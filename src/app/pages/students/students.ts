import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { finalize } from 'rxjs';
import { Student } from '../../models/student.model';
import { StudentService } from '../../services/student';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './students.html',
  styleUrl: './students.css'
})
export class Students {

  private studentService = inject(StudentService);
  private cdr = inject(ChangeDetectorRef);

  // Shared student list used by Students and Dashboard
  students = this.studentService.students;

  // Page states
  loading = false;
  saving = false;
  loadingError = false;
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  // Student form with validation
  studentForm = new FormGroup({
    studentId: new FormControl('', [
      Validators.required
    ]),
    fullName: new FormControl('', [
      Validators.required,
      Validators.minLength(2)
    ]),
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    phone: new FormControl('', [
      Validators.required
    ]),
    department: new FormControl('', [
      Validators.required
    ]),
    course: new FormControl('', [
      Validators.required
    ]),
    status: new FormControl('Active', [
      Validators.required
    ])
  });

  constructor() {
    this.loadStudents();
  }

  // Load students from our backend API
  loadStudents(): void {

    this.loading = true;
    this.loadingError = false;
    this.errorMessage = '';

    this.studentService.getStudents()
      .pipe(
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (data) => {
          this.studentService.setStudents(data);
        },

        error: () => {
          this.loadingError = true;
          this.errorMessage =
            'Unable to load students. Please try again.';
        }
      });
  }

  // Add a new student or update an existing student
  saveStudent(): void {

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      this.successMessage = '';
      return;
    }

    const formValue = this.studentForm.getRawValue();

    // Student details taken from the form
    const studentData = {
      studentId: formValue.studentId ?? '',
      fullName: formValue.fullName ?? '',
      email: formValue.email ?? '',
      phone: formValue.phone ?? '',
      department: formValue.department ?? '',
      course: formValue.course ?? '',
      status: formValue.status ?? 'Active'
    };

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Update an existing student
    if (this.editingId !== null) {

      const updatedStudent: Student = {
        id: this.editingId,
        ...studentData
      };

      this.studentService.updateStudent(updatedStudent)
        .pipe(
          finalize(() => {
            this.saving = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (savedStudent) => {

            this.studentService.updateStudentInList(savedStudent);

            this.successMessage = 'Student updated successfully!';

            this.cancelEdit();
          },

          error: (error) => {
            console.error('Update error:', error);

            // Show the message sent by the backend if there is one
            this.errorMessage =
              error.error?.message ?? 'Unable to update student.';
          }
        });

    } else {

      // Create a new student
      this.studentService.addStudent(studentData)
        .pipe(
          finalize(() => {
            this.saving = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: (savedStudent) => {

            // The server returns the student with its real id
            this.studentService.addStudentToList(savedStudent);

            this.successMessage = 'Student added successfully!';

            this.cancelEdit();
          },

          error: (error) => {
            console.error('Add student error:', error);

            this.errorMessage =
              error.error?.message ?? 'Unable to add student.';
          }
        });
    }
  }

  // Load student details into the form for editing
  editStudent(student: Student): void {

    this.editingId = student.id;

    this.studentForm.patchValue({
      studentId: student.studentId,
      fullName: student.fullName,
      email: student.email,
      phone: student.phone,
      department: student.department,
      course: student.course,
      status: student.status
    });

    this.errorMessage = '';
    this.successMessage = '';
  }

  // Reset the form and cancel editing
  cancelEdit(): void {

    this.editingId = null;

    this.studentForm.reset({
      studentId: '',
      fullName: '',
      email: '',
      phone: '',
      department: '',
      course: '',
      status: 'Active'
    });
  }

  // Check whether a form field is invalid
  isInvalid(fieldName: string): boolean {

    const control = this.studentForm.get(fieldName);

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty)
    );
  }

  // Delete a student
  deleteStudent(id: number): void {

    this.errorMessage = '';
    this.successMessage = '';

    this.studentService.deleteStudent(id)
      .subscribe({
        next: () => {

          this.studentService.removeStudentFromList(id);

          if (this.editingId === id) {
            this.cancelEdit();
          }

          this.successMessage = 'Student deleted successfully!';

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Delete error:', error);

          this.errorMessage =
            error.error?.message ?? 'Unable to delete student.';
        }
      });
  }
}