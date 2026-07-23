export interface NavItem {
  label: string
  path: string
  icon: string
}

/** Menú SISGETRA — Manual de Manejo + ECM + módulos secundarios */
export const SISGETRA_NAV: NavItem[] = [
  { label: 'Inicio', path: '/app/inicio', icon: 'pi-home' },
  { label: 'Recepción', path: '/app/recepcion', icon: 'pi-inbox' },
  { label: 'Ingresos', path: '/app/ingresos', icon: 'pi-sign-in' },
  { label: 'Salidas', path: '/app/salidas', icon: 'pi-sign-out' },
  { label: 'Remisiones', path: '/app/remisiones', icon: 'pi-send' },
  { label: 'Observar', path: '/app/observar', icon: 'pi-exclamation-triangle' },
  { label: 'Conclusión', path: '/app/conclusion', icon: 'pi-check-circle' },
  { label: 'Tareas', path: '/app/tareas', icon: 'pi-list-check' },
  { label: 'Buscador', path: '/app/buscar', icon: 'pi-search' },
  { label: 'Reportes', path: '/app/reportes', icon: 'pi-chart-bar' },
  { label: 'Expedientes', path: '/app/expedientes', icon: 'pi-folder' },
  { label: 'Pre-reg', path: '/app/preregistro', icon: 'pi-file-edit' },
  { label: 'Inspecciones', path: '/app/inspecciones', icon: 'pi-map-marker' },
  { label: 'Seguimiento', path: '/app/seguimiento', icon: 'pi-users' },
  { label: 'Catastro', path: '/app/catastro', icon: 'pi-building' },
  { label: 'Portal', path: '/portal', icon: 'pi-globe' },
  { label: 'Perfil', path: '/app/perfil', icon: 'pi-user' },
]

/** @deprecated Use SISGETRA_NAV */
export const NEXUS_NAV = SISGETRA_NAV
