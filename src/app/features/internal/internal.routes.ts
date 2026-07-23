import { Routes } from '@angular/router'
import { internalGuard } from '../../core/auth/auth.guard'

export const INTERNAL_ROUTES: Routes = [
  {
    path: 'interno',
    canActivate: [internalGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'tablero' },
      {
        path: 'tablero',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.page').then((m) => m.DashboardPage),
      },
      {
        path: 'bandeja',
        loadComponent: () => import('./pages/inbox/inbox.page').then((m) => m.InboxPage),
      },
      {
        path: 'expedientes',
        loadComponent: () =>
          import('./pages/cases/list/cases-list.page').then((m) => m.CasesPage),
      },
      {
        path: 'expedientes/:id',
        loadComponent: () =>
          import('./pages/cases/detail/case-detail.page').then((m) => m.CaseDetailPage),
      },
    ],
  },
]
