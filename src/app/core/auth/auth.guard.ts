import { inject } from '@angular/core'
import { CanActivateFn } from '@angular/router'
import { AuthService, PortalKind } from './auth.service'

export function authGuard(portal?: PortalKind): CanActivateFn {
  return async () => {
    const auth = inject(AuthService)
    const target = portal ?? auth.currentPortal()
    const path = target === 'internal' ? '/interno' : '/ciudadano'

    if (!auth.isReady())
      await auth.init(target)

    if (!auth.isAuthenticated() || (portal && auth.currentPortal() !== portal)) {
      await auth.login(target, path)
      return false
    }

    return true
  }
}

export const citizenGuard = authGuard('citizen')
export const internalGuard = authGuard('internal')
