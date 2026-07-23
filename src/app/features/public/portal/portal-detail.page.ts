import { Component, computed, inject, input } from '@angular/core'
import { DatePipe } from '@angular/common'
import { RouterLink } from '@angular/router'
import { TramiteMockService } from '../../../data-access/mock/tramite-mock.service'

@Component({
  selector: 'gedoc-portal-detail-page',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './portal-detail.page.html',
  styleUrl: './portal-detail.page.scss',
})
export class PortalDetailPage {
  readonly numero = input.required<string>()
  readonly data = inject(TramiteMockService)

  readonly tramite = computed(() => this.data.getByNumero(this.numero()))
  readonly obs = computed(() => {
    const t = this.tramite()
    return t
      ? this.data.observacionesDe(t.id).filter((o) => o.tipo === 'LEGAL' || o.tipo === 'TECNICA')
      : []
  })

  readonly fases = [
    { key: 'RECEPCIÓN DE TRÁMITES', label: 'Recepción', desc: 'Su solicitud fue registrada.' },
    { key: 'REVISION DOCUMENTAL', label: 'Revisión documental', desc: 'Validación de requisitos.' },
    { key: 'PROGRAMAR INSPECCIÓN', label: 'Programar inspección', desc: 'Se agenda la visita técnica.' },
    { key: 'INSPECCIÓN TÉCNICA', label: 'Inspección técnica', desc: 'Verificación en campo.' },
    { key: 'REVISIÓN LEGAL', label: 'Revisión legal', desc: 'Validación documental.' },
    { key: 'APROBACIÓN / INFORME', label: 'Aprobación', desc: 'Informe y resolución.' },
    { key: 'GENERAR DOCUMENTOS', label: 'Documentos', desc: 'Generación de certificados.' },
    { key: 'FINALIZACIÓN', label: 'Finalización', desc: 'Trámite concluido.' },
  ]

  estadoFase(key: string): 'done' | 'current' | 'todo' {
    const t = this.tramite()
    if (!t) return 'todo'
    if (t.estado === 'FINALIZADO') return 'done'
    const idx = this.fases.findIndex((f) => f.key === key)
    const cur = this.fases.findIndex((f) => f.key === t.tareaActual)
    if (cur < 0) return key === t.tareaActual ? 'current' : 'todo'
    if (idx < cur) return 'done'
    if (idx === cur) return t.estado === 'OBSERVADO' ? 'current' : 'current'
    return 'todo'
  }

  progreso(): number {
    const t = this.tramite()
    if (!t) return 0
    if (t.estado === 'FINALIZADO') return 100
    const cur = this.fases.findIndex((f) => f.key === t.tareaActual)
    if (cur < 0) return 10
    return Math.round(((cur + 0.5) / this.fases.length) * 100)
  }
}
