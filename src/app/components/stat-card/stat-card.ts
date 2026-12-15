import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [],
  templateUrl: './stat-card.html',
  styleUrl: './stat-card.css'
})
export class StatCard {

  @Input() title: string = '';
  @Input() value: number = 0;
  @Input() description: string = '';
  @Input() icon: string = '';
  @Input() accent: string = 'blue';

  @Output() viewDetails = new EventEmitter<string>();

  showDetails() {
    this.viewDetails.emit(this.title);
  }
}