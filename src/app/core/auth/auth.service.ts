import { Injectable, computed, signal } from '@angular/core'
import Keycloak from 'keycloak-js'
import { environment } from '../../../environments/environment'

export type PortalKind = 'citizen' | 'internal'

const PORTAL_KEY = 'gedoc.portal'

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = signal<Keycloak | null>(null)
  private readonly ready = signal(false)
  private readonly portal = signal<PortalKind>(
    (sessionStorage.getItem(PORTAL_KEY) as PortalKind) || 'citizen',
  )
  private initInFlight: Promise<boolean> | null = null

  readonly isAuthenticated = computed(() => !!this.keycloak()?.authenticated)
  readonly currentPortal = computed(() => this.portal())
  readonly displayName = computed(() => {
    const kc = this.keycloak()
    if (!kc?.tokenParsed) return ''
    const parsed = kc.tokenParsed as Record<string, unknown>
    return String(parsed['preferred_username'] || parsed['email'] || '')
  })
  readonly roles = computed(() => {
    const kc = this.keycloak()
    return kc?.realmAccess?.roles ?? []
  })

  async init(portal: PortalKind = this.portal()): Promise<boolean> {
    const clientId = this.clientIdFor(portal)
    const existing = this.keycloak()

    if (existing && this.ready() && existing.clientId === clientId)
      return !!existing.authenticated

    if (this.initInFlight) return this.initInFlight

    this.portal.set(portal)
    sessionStorage.setItem(PORTAL_KEY, portal)

    this.initInFlight = this.createAndInit(clientId, { checkSso: true })
    try {
      return await this.initInFlight
    } finally {
      this.initInFlight = null
    }
  }

  async login(portal: PortalKind, redirectPath?: string): Promise<void> {
    const path = redirectPath ?? this.defaultPathFor(portal)
    const redirectUri = `${window.location.origin}${path}`
    const clientId = this.clientIdFor(portal)

    this.portal.set(portal)
    sessionStorage.setItem(PORTAL_KEY, portal)

    let kc = this.keycloak()
    const needsNewClient = !kc || !this.ready() || kc.clientId !== clientId

    if (needsNewClient) {
      // No check-sso here: that full-page redirect aborts interactive login.
      await this.createAndInit(clientId, { checkSso: false })
      kc = this.keycloak()
    }

    if (!kc) return

    if (kc.authenticated) {
      window.location.assign(redirectUri)
      return
    }

    await kc.login({ redirectUri })
  }

  async logout(): Promise<void> {
    await this.keycloak()?.logout({ redirectUri: `${window.location.origin}/` })
  }

  getToken(): string | undefined {
    return this.keycloak()?.token
  }

  async ensureToken(): Promise<string | undefined> {
    const kc = this.keycloak()
    if (!kc) return undefined
    try {
      await kc.updateToken(30)
    } catch {
      await kc.login({ redirectUri: window.location.href })
    }
    return kc.token
  }

  hasRole(role: string): boolean {
    return this.roles().includes(role)
  }

  isReady(): boolean {
    return this.ready()
  }

  private clientIdFor(portal: PortalKind): string {
    return portal === 'internal'
      ? environment.keycloak.internalClientId
      : environment.keycloak.citizenClientId
  }

  private defaultPathFor(portal: PortalKind): string {
    return portal === 'internal' ? '/interno' : '/ciudadano'
  }

  private async createAndInit(
    clientId: string,
    options: { checkSso: boolean },
  ): Promise<boolean> {
    const kc = new Keycloak({
      url: environment.keycloak.url,
      realm: environment.keycloak.realm,
      clientId,
    })

    const authenticated = await kc.init({
      ...(options.checkSso ? { onLoad: 'check-sso' as const } : {}),
      pkceMethod: 'S256',
      checkLoginIframe: false,
      // Avoid full-page prompt=none redirect when silent iframe is unavailable.
      silentCheckSsoFallback: false,
    })

    this.keycloak.set(kc)
    this.ready.set(true)
    return authenticated
  }
}
