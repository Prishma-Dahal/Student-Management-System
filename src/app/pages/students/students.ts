import { Component, ChangeDetectorRef, computed, inject, signal } from '@angular/core';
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
import { ConfirmDialog } from '../../components/confirm-dialog/confirm-dialog';

// Fields the student list can be sorted by
type SortField = 'fullName' | 'studentId' | 'department';

@Component({
  selector: 'app-students',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ConfirmDialog],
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

  // Search, filter and sort values
  searchTerm = signal('');
  statusFilter = signal('All');
  sortBy = signal<SortField>('fullName');

  // Student waiting for delete confirmation
  studentToDelete = signal<Student | null>(null);

  // List shown in the table after searching, filtering and sorting
  filteredStudents = computed(() => {

    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const sortField = this.sortBy();

    return this.students()
      .filter(student => {

        // Search by name, email or department
        const matchesSearch =
          student.fullName.toLowerCase().includes(term) ||
          student.email.toLowerCase().includes(term) ||
          student.department.toLowerCase().includes(term);

        // Filter by status
        const matchesStatus =
          status === 'All' || student.status === status;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a[sortField].localeCompare(b[sortField]));
  });

  // Student form with validation
  studentForm = new FormGroup({
    studentId: new FormControl('', [
      Validators.required,
      Validators.pattern(/^[A-Za-z0-9-]+$/)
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
      Validators.required,
      Validators.pattern(/^[0-9]{7,15}$/)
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

  // Update the search text
  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  // Update the status filter
  onStatusFilter(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value);
  }

  // Update the sort field
  onSort(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortField);
  }

  // Reset search, filter and sort
  clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('All');
    this.sortBy.set('fullName');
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

  // Open the delete confirmation dialog
  askDelete(student: Student): void {
    this.studentToDelete.set(student);
  }

  // Close the dialog without deleting
  cancelDelete(): void {
    this.studentToDelete.set(null);
  }

  // Delete the student after confirmation
  confirmDelete(): void {

    const student = this.studentToDelete();

    if (!student) {
      return;
    }

    this.studentToDelete.set(null);
    this.errorMessage = '';
    this.successMessage = '';

    this.studentService.deleteStudent(student.id)
      .subscribe({
        next: () => {

          this.studentService.removeStudentFromList(student.id);

          if (this.editingId === student.id) {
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