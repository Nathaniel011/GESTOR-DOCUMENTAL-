import { Component, OnInit, inject, signal } from '@angular/core'
import { ActivatedRoute } from '@angular/router'
import { CaseFileApi } from '../../../../../data-access/cases/case-file.api'
import { CaseFileSummary } from '../../../../../data-access/cases/case-file.model'
import { LiveRouteComponent } from '../../../../../shared/ui/live-route/live-route'
import { PageHeaderComponent } from '../../../../../shared/ui/page-header/page-header'

@Component({
  selector: 'gedoc-case-detail-page',
  standalone: true,
  imports: [LiveRouteComponent, PageHeaderComponent],
  templateUrl: './case-detail.page.html',
  styleUrl: './case-detail.page.scss',
})
export class CaseDetailPage implements OnInit {
  private readonly caseFileApi = inject(CaseFileApi)
  private readonly route = inject(ActivatedRoute)

  readonly item = signal<CaseFileSummary | null>(null)
  readonly error = signal('')

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')
    if (!id) {
      this.error.set('Identificador inválido')
      return
    }

    this.caseFileApi.getById(id).subscribe({
      next: (item) => this.item.set(item),
      error: () => this.error.set('No se pudo cargar el expediente.'),
    })
  }

  stageIndex(status: string): number {
    const map: Record<string, number> = {
      RECEIVED: 0,
      ASSIGNED: 1,
      IN_REVIEW: 2,
      APPROVED: 3,
      DISPATCHED: 4,
      CLOSED: 5,
    }
    return map[status] ?? 0
  }
}
