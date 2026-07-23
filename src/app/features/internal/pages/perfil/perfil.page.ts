import { Component, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { DemoAuthService } from '../../../../core/auth/demo-auth.service'
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header'

@Component({
  selector: 'gedoc-perfil-page',
  standalone: true,
  imports: [FormsModule, RouterLink, Button, PageHeaderComponent],
  templateUrl: './perfil.page.html',
  styleUrl: './perfil.page.scss',
})
export class PerfilPage {
  readonly auth = inject(DemoAuthService)

  actual = ''
  nueva = ''
  confirmacion = ''
  showActual = signal(false)
  showNueva = signal(false)
  error = signal('')
  ok = signal('')
  saving = signal(false)

  submit(): void {
    this.error.set('')
    this.ok.set('')
    this.saving.set(true)
    const err = this.auth.changePassword(this.actual, this.nueva, this.confirmacion)
    this.saving.set(false)
    if (err) {
      this.error.set(err)
      return
    }
    this.ok.set('Contraseña actualizada correctamente.')
    this.actual = ''
    this.nueva = ''
    this.confirmacion = ''
  }
}
