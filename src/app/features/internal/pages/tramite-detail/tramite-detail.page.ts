import { Component, computed, inject, input, signal } from '@angular/core'
import { DatePipe } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { DemoAuthService } from '../../../../core/auth/demo-auth.service'
import { FUNCIONARIOS_DEMO } from '../../../../data-access/mock/catalog'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import { ACCIONES_FLUJO_DEMO, TAREAS_FLUJO } from '../../../../data-access/mock/tramite.model'

@Component({
  selector: 'gedoc-tramite-detail-page',
  standalone: true,
  imports: [DatePipe, RouterLink, FormsModule, Button],
  templateUrl: './tramite-detail.page.html',
  styleUrl: './tramite-detail.page.scss',
})
export class TramiteDetailPage {
  readonly numero = input.required<string>()
  readonly data = inject(TramiteMockService)
  private readonly auth = inject(DemoAuthService)
  private readonly router = inject(Router)
  readonly acciones = ACCIONES_FLUJO_DEMO
  readonly actionMsg = signal('')
  readonly actionErr = signal('')
  proveidoTexto = ''

  readonly tramite = computed(() => this.data.getByNumero(this.numero()))
  readonly obs = computed(() => {
    const t = this.tramite()
    return t ? this.data.observacionesDe(t.id) : []
  })
  readonly proveidos = computed(() => {
    const t = this.tramite()
    return t ? this.data.proveidosDe(t.id) : []
  })
  readonly expediente = computed(() => {
    const t = this.tramite()
    return t ? this.data.expedienteDe(t.id) : undefined
  })
  readonly requisitos = computed(() => {
    const t = this.tramite()
    return t ? this.data.requisitosDe(t) : []
  })

  readonly fases = [...TAREAS_FLUJO].filter((f) => f !== 'DEVOLUCIÓN')

  faseEstado(fase: string): 'done' | 'current' | 'todo' {
    const t = this.tramite()
    if (!t) return 'todo'
    if (t.estado === 'FINALIZADO') return 'done'
    const idx = this.fases.indexOf(fase as (typeof this.fases)[number])
    const cur = this.fases.indexOf(t.tareaActual as (typeof this.fases)[number])
    if (cur === -1) return fase === t.tareaActual ? 'current' : 'todo'
    if (idx < cur) return 'done'
    if (idx === cur) return 'current'
    return 'todo'
  }

  ejecutar(accionId: string) {
    const t = this.tramite()
    if (!t) return
    this.actionMsg.set('')
    this.actionErr.set('')
    this.data.clearFeedback()
    const actor = this.auth.displayName()
    const rol = this.auth.currentUser()?.rol
    const esAdmin = rol === 'admin'
    const esJefe = rol === 'jefe' || esAdmin

    if (accionId === 'avanzar') {
      if (t.estadoConfirmacion === 'PENDIENTE') {
        if (!this.data.confirmarIngreso(t.id, actor, esAdmin)) {
          this.actionErr.set(this.data.getLastError() ?? 'No se pudo confirmar ingreso.')
          return
        }
        this.actionMsg.set(this.data.getLastMessage() ?? 'Ingreso confirmado.')
        return
      }
      if (t.estadoConfirmacion === 'VENCIDO' || t.estado === 'BLOQUEADO') {
        if (!this.data.reenviarSiVencido(t.id, actor, esJefe)) {
          this.actionErr.set(this.data.getLastError() ?? 'No se pudo reenviar.')
          return
        }
        this.actionMsg.set(this.data.getLastMessage() ?? 'Reenvío registrado.')
        return
      }
      const receptor =
        FUNCIONARIOS_DEMO.find((f) => f.nombre !== actor && f.rol !== 'recepcionista')?.nombre ??
        actor
      if (
        !this.data.enviarSalida({
          tramiteId: t.id,
          modo: 'tarea',
          destinoFuncionario: receptor,
          actor,
          esAdmin,
        })
      ) {
        this.actionErr.set(this.data.getLastError() ?? 'No se pudo avanzar/salir.')
        return
      }
      this.actionMsg.set(this.data.getLastMessage() ?? 'Salida registrada.')
      return
    }
    if (accionId === 'observar') {
      void this.router.navigate(['/app/observar'], { queryParams: { nro: t.numero } })
      return
    }
    if (accionId === 'derivar') {
      void this.router.navigateByUrl('/app/salidas')
      return
    }
    if (accionId === 'finalizar') {
      void this.router.navigateByUrl('/app/conclusion')
    }
  }

  agregarProveido() {
    const t = this.tramite()
    if (!t || !this.proveidoTexto.trim()) return
    this.data.addProveido(t.id, this.proveidoTexto.trim(), this.auth.displayName() || 'Funcionario')
    this.proveidoTexto = ''
    this.actionMsg.set('Proveído agregado (inmutable tras guardar — demo).')
  }
}
