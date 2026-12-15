import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Students } from './students';

describe('Students', () => {
  let component: Students;
  let fixture: ComponentFixture<Students>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Students],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(Students);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not accept an empty form', () => {
    expect(component.studentForm.invalid).toBe(true);
  });

  it('should accept valid information', () => {
    component.studentForm.setValue({
      studentId: 'STU001',
      fullName: 'Ram Sharma',
      email: 'ram@example.com',
      phone: '9800000000',
      department: 'IT',
      course: 'BSc Computing',
      status: 'Active'
    });

    expect(component.studentForm.valid).toBe(true);
  });

  it('should reject an invalid email', () => {
    component.studentForm.controls.email.setValue('student@');

    expect(component.studentForm.controls.email.hasError('email')).toBe(true);
  });

  it('should require a student ID', () => {
    component.studentForm.controls.studentId.setValue('');

    expect(component.studentForm.controls.studentId.hasError('required')).toBe(true);
  });
});