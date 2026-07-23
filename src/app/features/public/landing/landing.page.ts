import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { AuthService, PortalKind } from '../../../core/auth/auth.service'

@Component({
  selector: 'gedoc-landing-page',
  standalone: true,
  imports: [RouterLink, Button],
  templateUrl: './landing.page.html',
  styleUrl: './landing.page.scss',
})
export class LandingPage {
  private readonly auth = inject(AuthService)

  enter(portal: PortalKind) {
    const path = portal === 'internal' ? '/interno' : '/ciudadano'
    void this.auth.login(portal, path)
  }
}
