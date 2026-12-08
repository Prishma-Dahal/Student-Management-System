
import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StatCard } from '../../components/stat-card/stat-card';
import { StudentService } from '../../services/student';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, StatCard],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard {

    private studentService = inject(StudentService);

    // Get the shared student list
    students = this.studentService.students;

    // Calculate the total number of students
    totalStudents = computed(() =>
        this.students().length
    );

    // Calculate the number of active students
    activeStudents = computed(() =>
        this.students().filter(student =>
            student.status.toLowerCase() === 'active'
        ).length
    );

    // Calculate the number of pending students
    pendingApplications = computed(() =>
        this.students().filter(student =>
            student.status.toLowerCase() === 'pending'
        ).length
    );

    // Stores the selected dashboard card
    selectedStat: string = '';

    // Handles card selection
    handleViewDetails(title: string) {
        this.selectedStat = title;
    }
}
