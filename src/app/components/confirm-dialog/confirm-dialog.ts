import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.css'
})
export class ConfirmDialog {

  // Text shown in the dialog (given by the parent component)
  title = input('Confirm');
  message = input('Are you sure?');
  confirmText = input('Confirm');

  // Events sent back to the parent component
  confirmed = output<void>();
  cancelled = output<void>();
}