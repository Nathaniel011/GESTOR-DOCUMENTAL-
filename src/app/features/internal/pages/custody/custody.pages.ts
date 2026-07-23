import { DatePipe } from '@angular/common'
import { Component, OnInit, inject, input, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { DemoAuthService } from '../../../../core/auth/demo-auth.service'
import { DESTINOS_CIERRE, DESTINOS_TAREA, FUNCIONARIOS_DEMO } from '../../../../data-access/mock/catalog'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import type { Tramite } from '../../../../data-access/mock/tramite.model'

const FLUJO = [
  'RECEPCIÓN DE TRÁMITES',
  'REVISION DOCUMENTAL',
  'PROGRAMAR INSPECCIÓN',
  'INSPECCIÓN TÉCNICA',
  'REVISIÓN LEGAL',
  'APROBACIÓN / INFORME',
  'GENERAR DOCUMENTOS',
  'FINALIZACIÓN',
]

function siguienteDe(tarea: string): string | undefined {
  const idx = FLUJO.indexOf(tarea)
  return idx >= 0 && idx < FLUJO.length - 1 ? FLUJO[idx + 1] : undefined
}

@Component({
  selector: 'sis-ingresos-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './ingresos.page.html',
  styleUrl: './custody.shared.scss',
})
export class IngresosPage implements OnInit {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  readonly selected = signal<Set<string>>(new Set())
  readonly msg = signal('')
  readonly err = signal('')

  ngOnInit() {
    this.data.syncVencidos()
  }

  rows(): Tramite[] {
    return this.data
      .tramites()
      .filter(
        (t) =>
          t.estadoConfirmacion === 'PENDIENTE' ||
          t.estadoConfirmacion === 'VENCIDO' ||
          t.estado === 'BLOQUEADO',
      )
  }

  toggle(id: string) {
    const next = new Set(this.selected())
    if (next.has(id)) next.delete(id)
    else next.add(id)
    this.selected.set(next)
  }

  isSelected(id: string) {
    return this.selected().has(id)
  }

  isVencido(t: Tramite) {
    return t.estadoConfirmacion === 'VENCIDO' || t.estado === 'BLOQUEADO'
  }

  aceptar() {
    this.msg.set('')
    this.err.set('')
    this.data.clearFeedback()
    const actor = this.auth.displayName()
    const esAdmin = this.auth.currentUser()?.rol === 'admin'
    const esJefe = this.auth.currentUser()?.rol === 'jefe' || esAdmin
    let ok = 0
    for (const id of this.selected()) {
      const t = this.data.getById(id)
      if (!t) continue
      if (this.isVencido(t)) {
        if (this.data.reenviarSiVencido(id, actor, esJefe)) ok++
      } else if (this.data.confirmarIngreso(id, actor, esAdmin)) {
        ok++
      }
    }
    const e = this.data.getLastError()
    const m = this.data.getLastMessage()
    if (e && ok === 0) this.err.set(e)
    if (m) this.msg.set(m)
    if (ok > 0) this.selected.set(new Set())
  }
}

@Component({
  selector: 'sis-salidas-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './salidas.page.html',
  styleUrl: './custody.shared.scss',
})
export class SalidasPage {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  readonly destinos = DESTINOS_TAREA
  readonly selected = signal<Set<string>>(new Set())
  destinoMap: Record<string, string> = {}
  readonly msg = signal('')
  readonly err = signal('')

  rows(): Tramite[] {
    return this.data
      .tramites()
      .filter(
        (t) =>
          (t.estado === 'EN_PROCESO' || t.estado === 'OBSERVADO') &&
          t.estadoConfirmacion === 'CONFIRMADO',
      )
  }

  nextHint(t: Tramite) {
    return siguienteDe(t.tareaActual)
  }

  toggle(id: string) {
    const next = new Set(this.selected())
    if (next.has(id)) next.delete(id)
    else next.add(id)
    this.selected.set(next)
  }

  isSelected(id: string) {
    return this.selected().has(id)
  }

  aceptar() {
    this.msg.set('')
    this.err.set('')
    this.data.clearFeedback()
    const actor = this.auth.displayName()
    const esAdmin = this.auth.currentUser()?.rol === 'admin'
    let ok = 0
    for (const id of this.selected()) {
      const t = this.data.getById(id)
      if (!t) continue
      const dest = this.destinoMap[id] || this.nextHint(t) || ''
      if (!dest) {
        this.err.set('Seleccione un destino válido.')
        continue
      }
      const receptor =
        FUNCIONARIOS_DEMO.find((f) => f.nombre !== actor && f.rol !== 'recepcionista')?.nombre ??
        actor
      if (
        this.data.enviarSalida({
          tramiteId: id,
          modo: 'tarea',
          destinoTarea: dest,
          destinoFuncionario: receptor,
          actor,
          esAdmin,
        })
      )
        ok++
    }
    const e = this.data.getLastError()
    const m = this.data.getLastMessage()
    if (e && ok === 0) this.err.set(e)
    if (m) this.msg.set(m)
    if (ok > 0) this.selected.set(new Set())
  }
}

@Component({
  selector: 'sis-salidas-func-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './salidas-func.page.html',
  styleUrl: './custody.shared.scss',
})
export class SalidasFuncionariosPage {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  readonly funcionarios = FUNCIONARIOS_DEMO.filter((f) => f.rol !== 'recepcionista')
  readonly selected = signal<Set<string>>(new Set())
  destinoMap: Record<string, string> = {}
  readonly msg = signal('')
  readonly err = signal('')

  rows(): Tramite[] {
    const actor = this.auth.displayName()
    const esAdmin = this.auth.currentUser()?.rol === 'admin'
    return this.data
      .tramites()
      .filter(
        (t) =>
          (t.estado === 'EN_PROCESO' || t.estado === 'OBSERVADO') &&
          t.estadoConfirmacion === 'CONFIRMADO' &&
          (esAdmin || t.funcionarioActual.toLowerCase().includes(actor.split(' ')[0]?.toLowerCase() ?? '')),
      )
  }

  toggle(id: string) {
    const next = new Set(this.selected())
    if (next.has(id)) next.delete(id)
    else next.add(id)
    this.selected.set(next)
  }

  isSelected(id: string) {
    return this.selected().has(id)
  }

  aceptar() {
    this.msg.set('')
    this.err.set('')
    this.data.clearFeedback()
    const actor = this.auth.displayName()
    const esAdmin = this.auth.currentUser()?.rol === 'admin'
    let ok = 0
    for (const id of this.selected()) {
      const destNombre = this.destinoMap[id]
      if (!destNombre) continue
      if (
        this.data.enviarSalida({
          tramiteId: id,
          modo: 'persona',
          destinoFuncionario: destNombre,
          actor,
          esAdmin,
        })
      )
        ok++
    }
    const e = this.data.getLastError()
    const m = this.data.getLastMessage()
    if (e && ok === 0) this.err.set(e)
    if (m) this.msg.set(m)
    if (ok > 0) this.selected.set(new Set())
  }
}

@Component({
  selector: 'sis-remisiones-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './remisiones.page.html',
  styleUrl: './custody.shared.scss',
})
export class RemisionesPage {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  readonly funcionarios = FUNCIONARIOS_DEMO.filter((f) => f.rol !== 'recepcionista')
  readonly selected = signal<Set<string>>(new Set())
  destinoMap: Record<string, string> = {}
  readonly msg = signal('')
  readonly err = signal('')

  rows(): Tramite[] {
    return this.data
      .tramites()
      .filter(
        (t) =>
          (t.tipo === 'CORRESPONDENCIA_GENERAL' || t.referencia.toLowerCase().includes('memorial')) &&
          (t.estado === 'EN_PROCESO' || t.estado === 'OBSERVADO') &&
          t.estadoConfirmacion === 'CONFIRMADO',
      )
  }

  toggle(id: string) {
    const next = new Set(this.selected())
    if (next.has(id)) next.delete(id)
    else next.add(id)
    this.selected.set(next)
  }

  isSelected(id: string) {
    return this.selected().has(id)
  }

  aceptar() {
    this.msg.set('')
    this.err.set('')
    this.data.clearFeedback()
    const actor = this.auth.displayName()
    const esAdmin = this.auth.currentUser()?.rol === 'admin' || this.auth.currentUser()?.rol === 'jefe'
    let ok = 0
    for (const id of this.selected()) {
      const dest = this.destinoMap[id]
      if (!dest) continue
      if (
        this.data.enviarSalida({
          tramiteId: id,
          modo: 'persona',
          destinoFuncionario: dest,
          actor,
          esAdmin,
        })
      )
        ok++
    }
    const e = this.data.getLastError()
    const m = this.data.getLastMessage()
    if (e && ok === 0) this.err.set(e)
    if (m) this.msg.set(m)
    if (ok > 0) this.selected.set(new Set())
  }
}

@Component({
  selector: 'sis-conclusion-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './conclusion.page.html',
  styleUrl: './custody.shared.scss',
})
export class ConclusionPage {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  readonly destinos = DESTINOS_CIERRE
  numero = '2570'
  tipo: 'CONCLUSION' | 'DEVOLUCION' = 'CONCLUSION'
  destino = 'ARCHIVOS'
  motivo = ''
  readonly msg = signal('')
  readonly err = signal('')

  tramite() {
    return this.data.getByNumero(this.numero)
  }

  aceptar() {
    this.msg.set('')
    this.err.set('')
    const t = this.tramite()
    if (!t) {
      this.err.set('Trámite no encontrado.')
      return
    }
    const ok = this.data.concluir({
      tramiteId: t.id,
      tipo: this.tipo,
      destino: this.destino,
      motivo: this.motivo,
      actor: this.auth.displayName(),
    })
    if (!ok) this.err.set(this.data.getLastError() ?? 'No se pudo concluir.')
    else this.msg.set(this.data.getLastMessage() ?? 'Listo.')
  }
}

@Component({
  selector: 'sis-recepcion-gen-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './recepcion-gen.page.html',
  styleUrl: './custody.shared.scss',
})
export class RecepcionGenericaPage {
  readonly data = inject(TramiteMockService)
  readonly titulo = input('Recepción')
  readonly descripcion = input('Reingreso de expedientes al flujo de trabajo.')

  rows() {
    return this.data.tramites().filter((t) => t.estado === 'DEVUELTO' || t.estado === 'OBSERVADO')
  }
}

@Component({
  selector: 'sis-correcciones-page',
  standalone: true,
  imports: [RecepcionGenericaPage],
  template: `<sis-recepcion-gen-page
    titulo="Recepción de Correcciones"
    descripcion="Reingreso de trámites corregidos por el tramitador"
  />`,
})
export class CorreccionesPage {}

@Component({
  selector: 'sis-recep-devoluciones-page',
  standalone: true,
  imports: [RecepcionGenericaPage],
  template: `<sis-recepcion-gen-page
    titulo="Recepción de Devoluciones"
    descripcion="Trámites devueltos que reingresan a la unidad"
  />`,
})
export class RecepDevolucionesPage {}

@Component({
  selector: 'sis-inspecciones-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './inspecciones.page.html',
  styleUrl: './custody.shared.scss',
})
export class InspeccionesPage {
  readonly data = inject(TramiteMockService)
  readonly inspeccionados = signal<Set<string>>(new Set())

  rows() {
    return this.data
      .tramites()
      .filter((t) => t.tareaActual.includes('INSPECCIÓN') && t.estado === 'EN_PROCESO')
  }

  toggle(id: string) {
    const next = new Set(this.inspeccionados())
    if (next.has(id)) next.delete(id)
    else next.add(id)
    this.inspeccionados.set(next)
  }

  isChecked(id: string) {
    return this.inspeccionados().has(id)
  }
}

@Component({
  selector: 'sis-seguimiento-page',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './seguimiento.page.html',
  styleUrl: './custody.shared.scss',
})
export class SeguimientoPersonalPage implements OnInit {
  readonly data = inject(TramiteMockService)
  readonly auth = inject(DemoAuthService)
  funcionario = ''

  ngOnInit() {
    this.funcionario = this.auth.displayName()
  }

  rows() {
    const q = this.funcionario.trim().toLowerCase()
    if (!q) return this.data.tramites()
    return this.data.tramites().filter((t) => t.funcionarioActual.toLowerCase().includes(q))
  }
}
