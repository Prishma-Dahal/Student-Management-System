
import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ReactiveFormsModule,
    FormGroup,
    FormControl,
    Validators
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
export class Students implements OnInit {

    private cdr = inject(ChangeDetectorRef);
    private studentService = inject(StudentService);

    // Read the shared student list from StudentService
    students = this.studentService.students;

    loading = false;
    saving = false;

    errorMessage = '';
    successMessage = '';

    editingId: number | null = null;

    // Allows 7 to 15 digits, spaces, +, - and brackets
    private phonePattern = /^(?=(?:\D*\d){7,15}\D*$)[0-9+() -]+$/;

    // Rejects values that contain only spaces
    private notBlank = /.*\S.*/;

    studentForm = new FormGroup({
        name: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(this.notBlank)]
        }),
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email]
        }),
        phone: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(this.phonePattern)]
        }),
        department: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(this.notBlank)]
        }),
        course: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(this.notBlank)]
        }),
        status: new FormControl('Active', {
            nonNullable: true
        })
    });

    ngOnInit() {
        this.loadStudents();
    }

    // Check whether a form field is invalid
    isInvalid(field: string): boolean {
        const control = this.studentForm.get(field);
        return !!control && control.invalid && control.touched;
    }

    // Retrieve students from the API
    loadStudents() {

        this.loading = true;
        this.errorMessage = '';
        this.successMessage = '';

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
                        phone: user.phone?.split(' x')[0] || '',
                        department: user.company?.name || 'General',
                        course: 'Not Assigned',
                        status: 'Active'
                    }));

                    // Save the API records in the shared service
                    this.studentService.setStudents(loadedStudents);
                },

                error: () => {
                    this.errorMessage =
                        'Unable to load students. Please check your internet connection and try again.';
                }

            });
    }

    // Add or update a student
    saveStudent() {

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
                ...formValue,
                id: this.editingId
            };

            this.studentService.updateStudent(updatedStudent)
                .pipe(
                    finalize(() => {
                        this.saving = false;
                        this.cdr.detectChanges();
                    })
                )
                .subscribe({

                    next: () => {

                        // Update the shared student list
                        this.studentService.updateStudentInList(updatedStudent);

                        this.successMessage =
                            'Student updated successfully!';

                        this.cancelEdit();
                    },

                    error: () => {
                        this.errorMessage =
                            'Unable to update student. Please try again.';
                    }

                });

        } else {

            // Create a new student
            const newStudent: Student = {
                ...formValue,
                id: 0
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

                        // Add the student to the shared list.
                        // StudentService assigns a unique ID.
                        this.studentService.addStudentToList(newStudent);

                        this.successMessage =
                            'Student added successfully!';

                        this.cancelEdit();
                    },

                    error: () => {
                        this.errorMessage =
                            'Unable to add student. Please try again.';
                    }

                });
        }
    }

    // Load student information into the form
    editStudent(student: Student) {

        this.editingId = student.id;

        this.studentForm.reset({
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

    // Delete a student
    deleteStudent(id: number) {

        if (confirm('Are you sure you want to delete this student?')) {

            this.errorMessage = '';
            this.successMessage = '';

            this.studentService.deleteStudent(id)
                .pipe(
                    finalize(() => {
                        this.cdr.detectChanges();
                    })
                )
                .subscribe({

                    next: () => {

                        // Remove only the selected student
                        this.studentService.removeStudentFromList(id);

                        if (this.editingId === id) {
                            this.cancelEdit();
                        }

                        this.successMessage =
                            'Student deleted successfully!';
                    },

                    error: () => {
                        this.errorMessage =
                            'Unable to delete student. Please try again.';
                    }

                });
        }
    }

    // Reset the form
    cancelEdit() {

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
}
