import { Component, inject, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { Tag } from 'primeng/tag'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import type { EstadoPreRegistro } from '../../../../data-access/mock/tramite.model'

const FUNCIONARIOS = [
  'Edgar Sánchez Potosí',
  'Franco Ariel Córdova',
  'Ivana Lorena Condy',
  'Jorge Gustavo Vargas',
  'Peter Pablo Velásquez',
  'Analida Maruchi Morales',
]

@Component({
  selector: 'gedoc-preregistro-page',
  standalone: true,
  imports: [DatePipe, Button, Tag],
  templateUrl: './preregistro.page.html',
  styleUrl: './ged-modules.scss',
})
export class PreRegistroPage {
  readonly data = inject(TramiteMockService)
  private readonly router = inject(Router)
  readonly message = signal('')

  severity(estado: EstadoPreRegistro): 'success' | 'warn' | 'info' | 'danger' | 'secondary' {
    if (estado === 'CONVERTIDO') return 'success'
    if (estado === 'PENDIENTE_VALIDACION') return 'warn'
    if (estado === 'RECHAZADO') return 'danger'
    return 'secondary'
  }

  convertir(id: string) {
    const created = this.data.convertirPreRegistro(id)
    if (!created) {
      this.message.set('Solo se pueden convertir pre-registros pendientes de validación.')
      return
    }
    void this.router.navigateByUrl(`/app/tramites/${created.numero}`)
  }
}

@Component({
  selector: 'gedoc-reasignar-page',
  standalone: true,
  imports: [FormsModule, Button],
  templateUrl: './reasignar.page.html',
  styleUrl: './ged-modules.scss',
})
export class ReasignarPage {
  readonly data = inject(TramiteMockService)
  readonly funcionarios = FUNCIONARIOS
  tramiteId = ''
  funcionario = FUNCIONARIOS[0]
  motivo = ''
  readonly ok = signal(false)

  constructor() {
    const first = this.data.tareasPendientes()[0]
    if (first) this.tramiteId = first.id
  }

  guardar() {
    if (!this.tramiteId || !this.motivo.trim()) return
    this.data.reasignar(this.tramiteId, this.funcionario, this.motivo.trim())
    this.ok.set(true)
    this.motivo = ''
  }
}

@Component({
  selector: 'gedoc-plantillas-page',
  standalone: true,
  imports: [Button, Tag],
  templateUrl: './plantillas.page.html',
  styleUrl: './ged-modules.scss',
})
export class PlantillasPage {
  readonly data = inject(TramiteMockService)
  readonly generated = signal('')

  generar(nombre: string) {
    this.generated.set(`Vista previa demo: se generaría «${nombre}» en PDF/DOCX.`)
  }
}

@Component({
  selector: 'gedoc-auditoria-page',
  standalone: true,
  imports: [DatePipe, Tag],
  templateUrl: './auditoria.page.html',
  styleUrl: './ged-modules.scss',
})
export class AuditoriaPage {
  readonly data = inject(TramiteMockService)

  severity(s: 'info' | 'warn' | 'critical'): 'info' | 'warn' | 'danger' {
    if (s === 'critical') return 'danger'
    if (s === 'warn') return 'warn'
    return 'info'
  }
}

@Component({
  selector: 'gedoc-notificaciones-page',
  standalone: true,
  imports: [DatePipe, RouterLink, Button],
  templateUrl: './notificaciones.page.html',
  styleUrl: './ged-modules.scss',
})
export class NotificacionesPage {
  readonly data = inject(TramiteMockService)

  marcar(id: string) {
    this.data.marcarNotificacionLeida(id)
  }

  marcarTodas() {
    this.data.marcarTodasLeidas()
  }
}
