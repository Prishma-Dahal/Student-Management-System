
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
  editingId: number | null = null;

  errorMessage = '';
  successMessage = '';

  // Student form with validation
  studentForm = new FormGroup({
    name: new FormControl('', [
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

  // Load students from the API
  loadStudents(): void {

    this.loading = true;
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

          const loadedStudents: Student[] = data.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone || 'Not Available',
            department: user.company?.name || 'General',
            course: 'Not Assigned',
            status: 'Active'
          }));

          // Store students in the shared service
          this.studentService.setStudents(loadedStudents);
        },

        error: () => {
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

    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Update an existing student
    if (this.editingId !== null) {

      const updatedStudent: Student = {
        id: this.editingId,
        name: formValue.name ?? '',
        email: formValue.email ?? '',
        phone: formValue.phone ?? '',
        department: formValue.department ?? '',
        course: formValue.course ?? '',
        status: formValue.status ?? 'Active'
      };

      // Locally added students do not need an API PUT request
      if (this.studentService.isLocallyAdded(updatedStudent.id)) {

        this.studentService.updateStudentInList(updatedStudent);

        this.successMessage = 'Student updated successfully!';
        this.cancelEdit();

        this.saving = false;
        this.cdr.detectChanges();

      } else {

        // Update existing API students
        this.studentService.updateStudent(updatedStudent)
          .pipe(
            finalize(() => {
              this.saving = false;
              this.cdr.detectChanges();
            })
          )
          .subscribe({
            next: () => {

              this.studentService.updateStudentInList(updatedStudent);

              this.successMessage =
                'Student updated successfully!';

              this.cancelEdit();
            },

            error: (error) => {
              console.error('Update error:', error);

              this.errorMessage =
                `Unable to update student. Error status: ${error.status}`;
            }
          });
      }

    } else {

      // Create a new student
      const newStudent: Student = {
        id: 0,
        name: formValue.name ?? '',
        email: formValue.email ?? '',
        phone: formValue.phone ?? '',
        department: formValue.department ?? '',
        course: formValue.course ?? '',
        status: formValue.status ?? 'Active'
      };

      this.studentService.addStudent(newStudent)
        .pipe(
          finalize(() => {
            this.saving = false;
            this.cdr.detectChanges();
          })
        )
        .subscribe({
          next: () => {

            // Assign a unique local ID and store the student
            this.studentService.addStudentToList(newStudent);

            this.successMessage =
              'Student added successfully!';

            this.cancelEdit();
          },

          error: (error) => {
            console.error('Add student error:', error);

            this.errorMessage =
              'Unable to add student. Please try again.';
          }
        });
    }
  }

  // Load student details into the form for editing
  editStudent(student: Student): void {

    this.editingId = student.id;

    this.studentForm.patchValue({
      name: student.name,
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
      name: '',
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

    // Delete locally added students without an API request
    if (this.studentService.isLocallyAdded(id)) {

      this.studentService.removeStudentFromList(id);

      if (this.editingId === id) {
        this.cancelEdit();
      }

      this.successMessage = 'Student deleted successfully!';

      this.cdr.detectChanges();
      return;
    }

    // Delete existing API students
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
            `Unable to delete student. Error status: ${error.status}`;
        }
      });
  }
}
