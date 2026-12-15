import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Dashboard } from './dashboard';
import { Student } from '../../models/student.model';
import { environment } from '../../../environments/environment';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let httpMock: HttpTestingController;

  // Sample students used instead of the real database
  const sampleStudents: Student[] = [
    {
      id: 1,
      studentId: 'STU001',
      fullName: 'Ram Sharma',
      email: 'ram@example.com',
      phone: '9800000001',
      department: 'Computing',
      course: 'BSc Computing',
      status: 'Active'
    },
    {
      id: 2,
      studentId: 'STU002',
      fullName: 'Sita Thapa',
      email: 'sita@example.com',
      phone: '9800000002',
      department: 'Business',
      course: 'BBA',
      status: 'Pending'
    },
    {
      id: 3,
      studentId: 'STU003',
      fullName: 'Hari Rai',
      email: 'hari@example.com',
      phone: '9800000003',
      department: 'Computing',
      course: 'BSc Computing',
      status: 'Active'
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    // Make sure there are no unexpected requests left
    httpMock.verify();
  });

  it('should create', () => {
    httpMock.expectOne(environment.apiUrl).flush([]);
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should calculate the statistics from the loaded students', () => {
    httpMock.expectOne(environment.apiUrl).flush(sampleStudents);
    fixture.detectChanges();

    expect(component.totalStudents()).toBe(3);
    expect(component.activeStudents()).toBe(2);
    expect(component.pendingApplications()).toBe(1);
  });

  it('should show at most 5 recent students', () => {
    const manyStudents: Student[] = Array.from({ length: 8 }, (_, index) => ({
      ...sampleStudents[0],
      id: index + 1,
      studentId: `STU00${index + 1}`
    }));

    httpMock.expectOne(environment.apiUrl).flush(manyStudents);
    fixture.detectChanges();

    expect(component.recentStudents().length).toBe(5);
  });
});