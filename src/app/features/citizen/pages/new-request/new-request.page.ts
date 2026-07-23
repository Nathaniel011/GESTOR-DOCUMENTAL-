import { Component, OnInit, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { Button } from 'primeng/button'
import { InputText } from 'primeng/inputtext'
import { Select } from 'primeng/select'
import { Textarea } from 'primeng/textarea'
import { CatalogApi } from '../../../../data-access/catalog/catalog.api'
import { ProcedureCatalog } from '../../../../data-access/catalog/catalog.model'
import { CitizenApi } from '../../../../data-access/citizen/citizen.api'
import { PageHeaderComponent } from '../../../../shared/ui/page-header/page-header'

@Component({
  selector: 'gedoc-new-request-page',
  standalone: true,
  imports: [
    FormsModule,
    Button,
    InputText,
    Select,
    Textarea,
    RouterLink,
    PageHeaderComponent,
  ],
  templateUrl: './new-request.page.html',
  styleUrl: './new-request.page.scss',
})
export class NewRequestPage implements OnInit {
  private readonly citizenApi = inject(CitizenApi)
  private readonly catalogApi = inject(CatalogApi)

  readonly procedures = signal<ProcedureCatalog[]>([])
  readonly saving = signal(false)
  readonly message = signal('')

  procedureCode = ''
  subject = ''
  description = ''

  ngOnInit() {
    this.catalogApi.listProcedures().subscribe({
      next: (procedures) => this.procedures.set(procedures),
      error: () => this.procedures.set([]),
    })
  }

  submit() {
    if (!this.procedureCode || !this.subject) {
      this.message.set('Seleccione trámite y complete el asunto.')
      return
    }

    this.saving.set(true)
    this.citizenApi
      .createPreRegistration({
        procedureCode: this.procedureCode,
        subject: this.subject,
        description: this.description,
      })
      .subscribe({
        next: (created) => {
          this.citizenApi.submitPreRegistration(created.id).subscribe({
            next: (submitted) => {
              this.message.set(
                `Solicitud enviada. Código: ${submitted.trackingCode || submitted.id}`,
              )
              this.citizenApi.downloadReceipt(submitted.id).subscribe({
                next: (blob) => {
                  const url = URL.createObjectURL(blob)
                  const anchor = document.createElement('a')
                  anchor.href = url
                  anchor.download = `comprobante-${submitted.trackingCode || submitted.id}.pdf`
                  anchor.click()
                  URL.revokeObjectURL(url)
                },
              })
              this.saving.set(false)
            },
            error: () => {
              this.message.set('Se creó el borrador, pero falló el envío.')
              this.saving.set(false)
            },
          })
        },
        error: () => {
          this.message.set('No se pudo crear la solicitud.')
          this.saving.set(false)
        },
      })
  }
}
