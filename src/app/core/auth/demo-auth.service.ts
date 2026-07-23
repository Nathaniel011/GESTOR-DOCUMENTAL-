import { Injectable, computed, signal } from '@angular/core'

export type PortalKind = 'citizen' | 'internal'

export interface DemoUser {
  ci: string
  nombre: string
  cargo: string
  rol: string
  reparticion?: string
  email?: string
}

const DEMO_USERS: DemoUser[] = [
  {
    ci: '4521890',
    nombre: 'Pedro Alfonzo Condori Fernandez',
    cargo: 'Recepcionista',
    rol: 'recepcionista',
    reparticion: 'Jefatura de Catastro Urbano',
    email: 'pedro@potosi.gob.bo',
  },
  {
    ci: '3892145',
    nombre: 'Franco Ariel Córdova Nogales',
    cargo: 'Técnico',
    rol: 'tecnico',
    reparticion: 'Jefatura de Catastro Urbano',
    email: 'franco@potosi.gob.bo',
  },
  {
    ci: '5123678',
    nombre: 'Edgar Sánchez Potosí',
    cargo: 'Inspector',
    rol: 'inspector',
    reparticion: 'Jefatura de Catastro Urbano',
    email: 'edgar@potosi.gob.bo',
  },
  {
    ci: '4987654',
    nombre: 'Peter Pablo Velásquez Ramos',
    cargo: 'Jefe de Unidad',
    rol: 'jefe',
    reparticion: 'Jefatura de Catastro Urbano',
    email: 'peter@potosi.gob.bo',
  },
  {
    ci: '0000001',
    nombre: 'Admin Sistema',
    cargo: 'Administrador',
    rol: 'admin',
    reparticion: 'Sistemas',
    email: 'admin@potosi.gob.bo',
  },
]

const SESSION_KEY = 'sisgetra.demo.user'
const PASSWORDS_KEY = 'sisgetra.demo.passwords'
const DEFAULT_PASSWORD = 'demo'

/**
 * Auth demo frontend-only (sin backend).
 * Contraseñas en localStorage del navegador.
 */
@Injectable({ providedIn: 'root' })
export class DemoAuthService {
  private readonly user = signal<DemoUser | null>(this.readSession())
  private readonly portal = signal<PortalKind>('internal')
  private passwords = this.loadPasswords()

  readonly isAuthenticated = computed(() => !!this.user())
  readonly currentPortal = computed(() => this.portal())
  readonly displayName = computed(() => this.user()?.nombre ?? '')
  readonly currentUser = this.user.asReadonly()

  login(ci: string, password: string): boolean {
    const found = DEMO_USERS.find((u) => u.ci === ci.trim())
    if (!found) return false
    const stored = this.passwords[found.ci] ?? DEFAULT_PASSWORD
    if (password !== stored) return false
    this.user.set(found)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(found))
    this.portal.set('internal')
    return true
  }

  logout(): void {
    this.user.set(null)
    sessionStorage.removeItem(SESSION_KEY)
  }

  changePassword(actual: string, nueva: string, confirmacion: string): string | null {
    const u = this.user()
    if (!u) return 'Debe iniciar sesión.'
    const stored = this.passwords[u.ci] ?? DEFAULT_PASSWORD
    if (!actual) return 'Ingrese la contraseña actual.'
    if (actual !== stored) return 'La contraseña actual no es correcta.'
    if (nueva.length < 4) return 'La nueva contraseña debe tener al menos 4 caracteres.'
    if (nueva !== confirmacion) return 'La confirmación no coincide.'
    if (nueva === actual) return 'La nueva contraseña debe ser distinta a la actual.'
    this.passwords = { ...this.passwords, [u.ci]: nueva }
    try {
      localStorage.setItem(PASSWORDS_KEY, JSON.stringify(this.passwords))
    } catch {
      /* ignore */
    }
    return null
  }

  setPortal(portal: PortalKind): void {
    this.portal.set(portal)
  }

  demoUsers(): DemoUser[] {
    return DEMO_USERS
  }

  initials(nombre = this.user()?.nombre ?? ''): string {
    return nombre
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('')
  }

  private loadPasswords(): Record<string, string> {
    try {
      const raw = localStorage.getItem(PASSWORDS_KEY)
      if (raw) return JSON.parse(raw) as Record<string, string>
    } catch {
      /* ignore */
    }
    const seed: Record<string, string> = {}
    for (const u of DEMO_USERS) seed[u.ci] = DEFAULT_PASSWORD
    return seed
  }

  private readSession(): DemoUser | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY)
      return raw ? (JSON.parse(raw) as DemoUser) : null
    } catch {
      return null
    }
  }
}
