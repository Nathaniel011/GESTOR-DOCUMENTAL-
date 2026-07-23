import { Component, inject } from '@angular/core'
import { RouterLink } from '@angular/router'
import { DatePipe } from '@angular/common'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import type { EstadoTramite } from '../../../../data-access/mock/tramite.model'

@Component({
  selector: 'gedoc-dashboard-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  readonly data = inject(TramiteMockService)

  badgeClass(estado: EstadoTramite): string {
    if (estado === 'FINALIZADO') return 'badge badge-ok'
    if (estado === 'OBSERVADO' || estado === 'DEVUELTO') return 'badge badge-warn'
    if (estado === 'BLOQUEADO') return 'badge badge-danger'
    return 'badge badge-info'
  }
}
