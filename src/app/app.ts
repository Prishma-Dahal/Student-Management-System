
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})

export class App {

  name: string = '';
  email: string = '';
  course: string = '';

  submittedMessage: string = '';

  onSubmit() {
    this.submittedMessage =
      'Form submitted successfully! Thank you, ' + this.name + '.';
  }

}
