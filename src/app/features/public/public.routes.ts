import { Routes } from '@angular/router'

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./landing/landing.page').then((m) => m.LandingPage),
  },
  {
    path: 'seguimiento',
    loadComponent: () => import('./tracking/tracking.page').then((m) => m.TrackingPage),
  },
]
