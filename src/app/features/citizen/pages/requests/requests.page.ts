import { Component, OnInit, inject, signal } from '@angular/core'
import { RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { TableModule } from 'primeng/table'
import { CitizenApi } from '../../../../data-access/citizen/citizen.api'
import { PreRegistration } from '../../../../data-access/citizen/pre-registration.model'
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header'
import { StatusChipComponent } from '../../../../shared/ui/status-chip/status-chip'

@Component({
  selector: 'gedoc-citizen-requests-page',
  standalone: true,
  imports: [RouterLink, Button, TableModule, PageHeaderComponent, StatusChipComponent],
  templateUrl: './requests.page.html',
  styleUrl: './requests.page.scss',
})
export class CitizenRequestsPage implements OnInit {
  private readonly api = inject(CitizenApi)
  readonly items = signal<PreRegistration[]>([])

  ngOnInit() {
    this.api.listPreRegistrations().subscribe({
      next: (items) => this.items.set(items),
      error: () => this.items.set([]),
    })
  }

  receipt(id: string) {
    this.api.downloadReceipt(id).subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = `comprobante-${id}.pdf`
        anchor.click()
        URL.revokeObjectURL(url)
      },
    })
  }
}
