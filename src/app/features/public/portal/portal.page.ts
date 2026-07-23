import { Component, computed, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { DatePipe } from '@angular/common'
import { TramiteMockService } from '../../../data-access/mock/tramite-mock.service'

@Component({
  selector: 'gedoc-portal-page',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe],
  templateUrl: './portal.page.html',
  styleUrl: './portal.page.scss',
})
export class PortalPage {
  readonly data = inject(TramiteMockService)
  ci = ''
  buscado = signal(false)

  readonly resultados = computed(() => {
    if (!this.buscado()) return []
    return this.data.search({ criterio: 'ci', valor: this.ci })
  })

  buscar() {
    this.buscado.set(true)
  }
}
