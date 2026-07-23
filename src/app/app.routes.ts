import { Routes } from '@angular/router'
import { demoInternalGuard } from './core/auth/demo-auth.guard'

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'portal',
    loadComponent: () =>
      import('./features/public/portal/portal.page').then((m) => m.PortalPage),
  },
  {
    path: 'portal/tramite/:numero',
    loadComponent: () =>
      import('./features/public/portal/portal-detail.page').then((m) => m.PortalDetailPage),
  },
  {
    path: 'app',
    canActivate: [demoInternalGuard],
    loadComponent: () =>
      import('./core/layout/shell-layout').then((m) => m.ShellLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./features/internal/pages/dashboard/dashboard.page').then((m) => m.DashboardPage),
      },
      {
        path: 'recepcion',
        loadComponent: () =>
          import('./features/internal/pages/recepcion/recepcion.page').then((m) => m.RecepcionPage),
      },
      {
        path: 'correcciones',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.CorreccionesPage),
      },
      {
        path: 'recep-devoluciones',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.RecepDevolucionesPage),
      },
      {
        path: 'ingresos',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.IngresosPage),
      },
      {
        path: 'salidas',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.SalidasPage),
      },
      {
        path: 'salidas-funcionarios',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then(
            (m) => m.SalidasFuncionariosPage,
          ),
      },
      {
        path: 'remisiones',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.RemisionesPage),
      },
      {
        path: 'conclusion',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.ConclusionPage),
      },
      {
        path: 'inspecciones',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then((m) => m.InspeccionesPage),
      },
      {
        path: 'seguimiento',
        loadComponent: () =>
          import('./features/internal/pages/custody/custody.pages').then(
            (m) => m.SeguimientoPersonalPage,
          ),
      },
      {
        path: 'preregistro',
        loadComponent: () =>
          import('./features/internal/pages/ged/ged.pages').then((m) => m.PreRegistroPage),
      },
      {
        path: 'derivados',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.DerivadosPage),
      },
      {
        path: 'tareas',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.TareasPage),
      },
      {
        path: 'buscar',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.BuscarPage),
      },
      {
        path: 'observar',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.ObservarPage),
      },
      {
        path: 'reasignar',
        loadComponent: () =>
          import('./features/internal/pages/ged/ged.pages').then((m) => m.ReasignarPage),
      },
      {
        path: 'coordinacion',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.CoordinacionPage),
      },
      {
        path: 'expedientes',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.ExpedientesPage),
      },
      {
        path: 'plantillas',
        loadComponent: () =>
          import('./features/internal/pages/ged/ged.pages').then((m) => m.PlantillasPage),
      },
      {
        path: 'prestamos',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then((m) => m.PrestamosPage),
      },
      {
        path: 'auditoria',
        loadComponent: () =>
          import('./features/internal/pages/ged/ged.pages').then((m) => m.AuditoriaPage),
      },
      {
        path: 'notificaciones',
        loadComponent: () =>
          import('./features/internal/pages/ged/ged.pages').then((m) => m.NotificacionesPage),
      },
      {
        path: 'reportes',
        loadComponent: () =>
          import('./features/internal/pages/ops/ops.pages').then((m) => m.ReportesPage),
      },
      {
        path: 'procedencias',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then(
            (m) => m.ProcedenciasPage,
          ),
      },
      {
        path: 'programar-inspeccion',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then(
            (m) => m.ProgramarInspeccionPage,
          ),
      },
      {
        path: 'catastro',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then((m) => m.InmueblesPage),
      },
      {
        path: 'mapa',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then((m) => m.MapaGisPage),
      },
      {
        path: 'planificacion',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then((m) => m.ProyectosPage),
      },
      {
        path: 'presupuesto',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then(
            (m) => m.PresupuestoPage,
          ),
      },
      {
        path: 'admin/usuarios',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then((m) => m.UsuariosPage),
      },
      {
        path: 'admin/parametros',
        loadComponent: () =>
          import('./features/internal/pages/secondary/secondary.pages').then(
            (m) => m.ParametrosPage,
          ),
      },
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/internal/pages/perfil/perfil.page').then((m) => m.PerfilPage),
      },
      {
        path: 'tramites/:numero',
        loadComponent: () =>
          import('./features/internal/pages/tramite-detail/tramite-detail.page').then(
            (m) => m.TramiteDetailPage,
          ),
      },
      { path: 'codificar', redirectTo: 'procedencias' },
    ],
  },
  { path: 'seguimiento', redirectTo: 'app/seguimiento' },
  { path: 'interno', redirectTo: 'app' },
  { path: '**', redirectTo: 'login' },
]
