import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { StatCard } from '../../components/stat-card/stat-card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, StatCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard {

  // Creating reactive dashboard values
  totalStudents = signal(120);

  activeStudents = signal(95);

  pendingApplications = signal(25);

  // Stores the selected card
  selectedStat: string = '';

  // Handles card selection
  handleViewDetails(title: string) {
    this.selectedStat = title;
  }

  // Adds a new student
  addStudent() {
    this.totalStudents.update(value => value + 1);
  }

  // Increases active student count
  activateStudent() {
    this.activeStudents.update(value => value + 1);
  }

  // Decreases pending applications
  approveApplication() {
    this.pendingApplications.update(value => Math.max(0, value - 1));
  }

}