import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Students } from './pages/students/students';

export const routes: Routes = [
  {
    path: 'dashboard',
    component: Dashboard
  },
  {
    path: 'students',
    component: Students
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];