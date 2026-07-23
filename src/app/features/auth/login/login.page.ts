import { Component, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { DemoAuthService } from '../../../core/auth/demo-auth.service'

@Component({
  selector: 'gedoc-login-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage {
  private readonly auth = inject(DemoAuthService)
  private readonly router = inject(Router)

  ci = '4521890'
  password = 'demo'
  error = signal('')
  showPassword = signal(false)
  submitting = signal(false)

  togglePassword() {
    this.showPassword.update((v) => !v)
  }

  submit() {
    this.submitting.set(true)
    this.error.set('')
    window.setTimeout(() => {
      if (this.auth.login(this.ci, this.password)) {
        void this.router.navigateByUrl('/app/inicio')
        return
      }
      this.submitting.set(false)
      this.error.set('CI o contraseña incorrectos. Demo: CI de la lista · clave demo')
    }, 450)
  }
}
