import { Component, inject, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Router } from '@angular/router'
import { TramiteMockService } from '../../../../data-access/mock/tramite-mock.service'
import { TIPOS_TRAMITE, type TipoTramiteSeicu } from '../../../../data-access/mock/tramite.model'

@Component({
  selector: 'gedoc-recepcion-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './recepcion.page.html',
  styleUrl: './recepcion.page.scss',
})
export class RecepcionPage {
  private readonly data = inject(TramiteMockService)
  private readonly router = inject(Router)

  readonly tipos = TIPOS_TRAMITE
  saved = signal(false)

  tipo: TipoTramiteSeicu = 'CERTIFICADO_CATASTRAL'
  tipoId = 'CI'
  ci = ''
  apellidoPaterno = ''
  apellidoMaterno = ''
  nombres = ''
  celular = ''
  email = ''
  direccion = ''
  apoderado = ''
  codigoCatastral = ''
  referencia = ''
  fojas = 10
  procedencia = 'VENTANILLA ÚNICA'

  guardar() {
    const tipoMeta = this.tipos.find((t) => t.value === this.tipo)!
    const created = this.data.addTramite({
      tipo: this.tipo,
      tipoLabel: tipoMeta.label,
      tareaActual: 'RECEPCIÓN DE TRÁMITES',
      solicitante: {
        tipoIdentificacion: this.tipoId as 'CI',
        identificacion: this.ci.padStart(7, '0'),
        nombres: this.nombres.toUpperCase(),
        apellidoPaterno: this.apellidoPaterno.toUpperCase(),
        apellidoMaterno: this.apellidoMaterno.toUpperCase() || undefined,
        celular: this.celular,
        email: this.email || undefined,
        direccion: this.direccion,
        departamento: 'Potosí',
        ciudad: 'Potosí',
      },
      apoderadoNombre: this.apoderado || undefined,
      codigoCatastral: this.codigoCatastral || undefined,
      referencia: this.referencia,
      fojas: this.fojas,
      procedencia: this.procedencia,
      funcionarioActual: 'Pedro Alfonzo Condori Fernandez',
    })
    this.saved.set(true)
    setTimeout(() => void this.router.navigateByUrl(`/app/tramites/${created.numero}`), 800)
  }
}
