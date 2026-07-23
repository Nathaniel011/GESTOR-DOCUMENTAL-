import { Location } from '@angular/common'
import { Component, computed, HostListener, inject, signal } from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router'
import { filter, map, startWith } from 'rxjs'
import { Button } from 'primeng/button'
import { DemoAuthService } from '../auth/demo-auth.service'
import { SISGETRA_NAV } from './nav.config'
import { TramiteMockService } from '../../data-access/mock/tramite-mock.service'

const CRUMB_LABELS: Record<string, string> = {
  inicio: 'Panel Principal',
  recepcion: 'Recepción',
  correcciones: 'Correcciones',
  'recep-devoluciones': 'Recep. Devoluciones',
  ingresos: 'Ingresos',
  salidas: 'Salidas',
  'salidas-funcionarios': 'Salidas a Funcionarios',
  remisiones: 'Remisiones',
  conclusion: 'Conclusión / Devolución',
  inspecciones: 'Inspecciones',
  seguimiento: 'Seguimiento Personal',
  preregistro: 'Pre-registro',
  derivados: 'Derivados',
  tareas: 'Tareas',
  buscar: 'Buscar trámite',
  observar: 'Observar',
  reasignar: 'Reasignar',
  coordinacion: 'Coordinación',
  expedientes: 'Expedientes',
  plantillas: 'Plantillas',
  prestamos: 'Préstamos',
  auditoria: 'Auditoría',
  notificaciones: 'Notificaciones',
  reportes: 'Reportes',
  procedencias: 'Procedencias',
  'programar-inspeccion': 'Programar Inspección',
  catastro: 'Inmuebles',
  mapa: 'Mapa GIS',
  planificacion: 'Proyectos',
  presupuesto: 'POA',
  admin: 'Administración',
  perfil: 'Mi perfil',
  tramites: 'Trámite',
}

@Component({
  selector: 'gedoc-shell-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Button],
  templateUrl: './shell-layout.html',
  styleUrl: './shell-layout.scss',
})
export class ShellLayoutComponent {
  readonly auth = inject(DemoAuthService)
  readonly data = inject(TramiteMockService)
  private readonly router = inject(Router)
  private readonly location = inject(Location)
  readonly nav = SISGETRA_NAV
  readonly menuOpen = signal(false)

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  )

  readonly crumb = computed(() => {
    const path = this.url()
    const segment = path.split('/').filter(Boolean)[1] ?? 'inicio'
    return CRUMB_LABELS[segment] ?? 'Gestión Documental'
  })

  readonly pageAnim = signal(true)

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => {
        this.menuOpen.set(false)
        this.pageAnim.set(false)
        requestAnimationFrame(() => this.pageAnim.set(true))
      })
  }

  toggleMenu() {
    this.menuOpen.update((open) => !open)
  }

  closeMenu() {
    this.menuOpen.set(false)
  }

  goBack() {
    this.closeMenu()
    if (typeof window !== 'undefined' && window.history.length > 1) {
      this.location.back()
      return
    }
    void this.router.navigateByUrl('/app/inicio')
  }

  logout() {
    this.auth.logout()
    void this.router.navigateByUrl('/login')
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    if (this.menuOpen()) this.closeMenu()
  }

  @HostListener('window:resize')
  onResize() {
    if (typeof window !== 'undefined' && window.innerWidth > 960 && this.menuOpen())
      this.closeMenu()
  }
}
