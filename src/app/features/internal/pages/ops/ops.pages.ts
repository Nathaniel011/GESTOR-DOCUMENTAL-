import { Component, computed, inject, input, OnInit, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { DatePipe } from '@angular/common'
import { Button } from 'primeng/button'
import { Card } from 'primeng/card'
import { DatePicker } from 'primeng/datepicker'
import { Select } from 'primeng/select'
import { TableModule } from 'primeng/table'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import type { EstadoTramite, TipoObservacion } from '../../../../data-access/mock/tramite.model'
import { DemoAuthService } from '../../../../core/auth/demo-auth.service'

type ListMode = 'derivados' | 'tareas' | 'buscar' | 'expedientes'

@Component({
  selector: 'gedoc-list-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './list.page.html',
  styleUrl: './list.page.scss',
})
export class ListPage implements OnInit {
  readonly data = inject(TramiteMockService)
  readonly listMode = input<ListMode>('tareas')
  readonly mode = signal<ListMode>('tareas')

  criterio = 'numero'
  valor = ''

  ngOnInit() {
    this.mode.set(this.listMode())
  }

  rows() {
    if (this.mode() === 'derivados') return this.data.derivados()
    if (this.mode() === 'tareas') return this.data.tareasPendientes()
    if (this.mode() === 'buscar') return this.data.search({ criterio: this.criterio, valor: this.valor })
    return this.data.tramites()
  }

  badgeClass(estado: EstadoTramite): string {
    if (estado === 'FINALIZADO') return 'badge badge-ok'
    if (estado === 'OBSERVADO' || estado === 'DEVUELTO') return 'badge badge-warn'
    if (estado === 'BLOQUEADO') return 'badge badge-danger'
    return 'badge badge-info'
  }
}

@Component({
  selector: 'gedoc-tareas-page',
  standalone: true,
  imports: [ListPage],
  template: `<gedoc-list-page listMode="tareas" />`,
})
export class TareasPage {}

@Component({
  selector: 'gedoc-derivados-page',
  standalone: true,
  imports: [ListPage],
  template: `<gedoc-list-page listMode="derivados" />`,
})
export class DerivadosPage {}

@Component({
  selector: 'gedoc-buscar-page',
  standalone: true,
  imports: [ListPage],
  template: `<gedoc-list-page listMode="buscar" />`,
})
export class BuscarPage {}

@Component({
  selector: 'gedoc-expedientes-page',
  standalone: true,
  imports: [ListPage],
  template: `<gedoc-list-page listMode="expedientes" />`,
})
export class ExpedientesPage {}

@Component({
  selector: 'gedoc-observar-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './observar.page.html',
})
export class ObservarPage implements OnInit {
  readonly data = inject(TramiteMockService)
  private readonly auth = inject(DemoAuthService)
  private readonly route = inject(ActivatedRoute)
  numero = '2372'
  tipo: TipoObservacion = 'LEGAL'
  texto = ''
  recomendacion = ''
  saved = signal(false)
  error = signal('')

  ngOnInit() {
    const nro = this.route.snapshot.queryParamMap.get('nro')
    if (nro) this.numero = nro
  }

  tramite() {
    return this.data.getByNumero(this.numero)
  }

  prevObs() {
    const t = this.tramite()
    return t ? this.data.observacionesDe(t.id) : []
  }

  guardar() {
    const t = this.tramite()
    this.error.set('')
    this.saved.set(false)
    if (!t || !this.texto) return
    if ((this.tipo === 'LEGAL' || this.tipo === 'INTERNA') && !this.recomendacion) {
      this.error.set('LEGAL e INTERNA exigen recomendación.')
      return
    }
    const err = this.data.addObservacion({
      tramiteId: t.id,
      numeroTramite: t.numero,
      tipo: this.tipo,
      texto: this.texto.toUpperCase(),
      recomendacion: this.recomendacion.toUpperCase(),
      funcionario: this.auth.displayName() || 'Funcionario demo',
    })
    if (err) {
      this.error.set(err)
      return
    }
    this.texto = ''
    this.recomendacion = ''
    this.saved.set(true)
  }
}

@Component({
  selector: 'gedoc-codificar-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './codificar.page.html',
})
export class CodificarPage {
  readonly data = inject(TramiteMockService)
  numero = '594'
  zona = '004'
  manzana = '0140'
  predio = '005'
  subpredio = '01'
  estado = 'PROCEDENTE'
  saved = signal(false)

  tramite() {
    return this.data.getByNumero(this.numero)
  }

  guardar() {
    this.saved.set(true)
  }
}

@Component({
  selector: 'gedoc-coordinacion-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './coordinacion.page.html',
})
export class CoordinacionPage {
  readonly data = inject(TramiteMockService)
  tecnico = 'Edgar Sánchez Potosí'
  fecha = '2026-03-25'
  hora = '09:00'
}

export interface ReportOption {
  id: string
  title: string
  description: string
  icon: string
}

@Component({
  selector: 'gedoc-reportes-page',
  standalone: true,
  imports: [FormsModule, Card, Button, DatePicker, Select, TableModule],
  templateUrl: './reportes.page.html',
  styleUrl: './reportes.page.scss',
})
export class ReportesPage {
  readonly data = inject(TramiteMockService)
  readonly selected = signal<string | null>('sla')
  readonly mostrarTabla = signal(false)

  desde: Date | null = new Date(2026, 2, 1)
  hasta: Date | null = new Date(2026, 2, 15)
  formato = 'ejecutivo'

  readonly formatos = [
    { label: 'Ejecutivo', value: 'ejecutivo' },
    { label: 'Detallado', value: 'detallado' },
    { label: 'Estadístico', value: 'estadistico' },
  ]

  readonly reportes: ReportOption[] = [
    {
      id: 'en-proceso',
      title: 'Trámites en proceso',
      description: 'Estado actual de todos los trámites activos por funcionario.',
      icon: 'pi-file',
    },
    {
      id: 'finalizados',
      title: 'Trámites finalizados',
      description: 'Listado de expedientes cerrados en el período seleccionado.',
      icon: 'pi-check-circle',
    },
    {
      id: 'observados',
      title: 'Trámites observados',
      description: 'Expedientes con observaciones pendientes de atención.',
      icon: 'pi-exclamation-triangle',
    },
    {
      id: 'sla',
      title: 'Tiempo de atención',
      description: 'Análisis de SLA por proceso y tarea.',
      icon: 'pi-clock',
    },
    {
      id: 'funcionario',
      title: 'Reporte por funcionario',
      description: 'Carga de trabajo y desempeño individual.',
      icon: 'pi-users',
    },
    {
      id: 'vencidos',
      title: 'Trámites vencidos',
      description: 'Expedientes con fecha límite superada.',
      icon: 'pi-calendar-times',
    },
  ]

  readonly resumen = computed(() => {
    const list = this.data.tramites()
    return {
      total: list.length,
      confirmados: list.filter((t) => t.estadoConfirmacion === 'CONFIRMADO').length,
      pendientesConf: list.filter((t) => t.estadoConfirmacion === 'PENDIENTE').length,
      vencidos: list.filter((t) => t.estadoConfirmacion === 'VENCIDO' || t.estado === 'BLOQUEADO')
        .length,
      observados: list.filter((t) => t.estado === 'OBSERVADO').length,
    }
  })

  readonly filas = computed(() => {
    const tareas = [
      'RECEPCIÓN DE TRÁMITES',
      'REVISION DOCUMENTAL',
      'INSPECCIÓN TÉCNICA',
      'APROBACIÓN / INFORME',
      'FINALIZACIÓN',
    ]
    const list = this.data.tramites()
    const obs = this.data.observaciones()
    return tareas.map((nombre) => {
      const enTarea = list.filter((t) => t.tareaActual === nombre)
      const pendientes = enTarea.filter(
        (t) => t.estado === 'EN_PROCESO' || t.estado === 'BLOQUEADO',
      ).length
      const conObs = enTarea.filter(
        (t) =>
          t.estado === 'OBSERVADO' || obs.some((o) => o.tramiteId === t.id && !o.resuelta),
      ).length
      const recibidos = Math.max(enTarea.length, pendientes)
      const evacuadosSinObs = Math.max(0, recibidos - pendientes - conObs)
      const total = Math.max(recibidos, 1)
      const avance = `${Math.round(((total - pendientes) / total) * 100)}%`
      return {
        tarea: nombre,
        recibidos,
        pendientes,
        sinObs: evacuadosSinObs,
        conObs,
        avance,
      }
    })
  })

  selectedMeta() {
    return this.reportes.find((r) => r.id === this.selected())
  }

  select(id: string) {
    this.selected.set(id)
    this.mostrarTabla.set(false)
  }

  generar() {
    this.mostrarTabla.set(true)
  }
}
