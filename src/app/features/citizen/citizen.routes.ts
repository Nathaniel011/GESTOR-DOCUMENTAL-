import { Routes } from '@angular/router'
import { citizenGuard } from '../../core/auth/auth.guard'

export const CITIZEN_ROUTES: Routes = [
  {
    path: 'ciudadano',
    canActivate: [citizenGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'solicitudes' },
      {
        path: 'solicitudes',
        loadComponent: () =>
          import('./pages/requests/requests.page').then((m) => m.CitizenRequestsPage),
      },
      {
        path: 'nueva',
        loadComponent: () =>
          import('./pages/new-request/new-request.page').then((m) => m.NewRequestPage),
      },
    ],
  },
]
