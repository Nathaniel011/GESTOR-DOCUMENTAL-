import { Component, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import {
  FUNCIONARIOS_DEMO,
  INMUEBLES_DEMO,
  PROYECTOS_DEMO,
  type InmuebleDemo,
} from '../../../../data-access/mock/catalog'

@Component({
  selector: 'sis-inmuebles-page',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './inmuebles.page.html',
  styleUrl: './secondary.shared.scss',
})
export class InmueblesPage {
  busqueda = ''
  readonly selected = signal<InmuebleDemo>(INMUEBLES_DEMO[0])

  filtrados() {
    const q = this.busqueda.trim().toLowerCase()
    if (!q) return INMUEBLES_DEMO
    return INMUEBLES_DEMO.filter(
      (i) =>
        i.codCatastral.includes(q) ||
        i.propietarioNombre.toLowerCase().includes(q) ||
        i.propietarioCI.includes(q),
    )
  }

  select(i: InmuebleDemo) {
    this.selected.set(i)
  }
}

@Component({
  selector: 'sis-mapa-page',
  standalone: true,
  template: `
    <div class="sec-page">
      <h1>Mapa GIS — diferido</h1>
      <p class="sub">SEICU / GIS queda fuera del núcleo hasta estabilizar custodia + expediente.</p>
      <div class="card warn">
        Placeholder visual. No se amplía cartografía en esta fase del prototipo.
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class MapaGisPage {}

@Component({
  selector: 'sis-proyectos-page',
  standalone: true,
  templateUrl: './proyectos.page.html',
  styleUrl: './secondary.shared.scss',
})
export class ProyectosPage {
  readonly proyectos = PROYECTOS_DEMO
}

@Component({
  selector: 'sis-presupuesto-page',
  standalone: true,
  template: `
    <div class="sec-page">
      <h1>POA / Ejecución presupuestaria</h1>
      <p class="sub">Módulo secundario — consulta de apoyo (prototipo).</p>
      <div class="card">
        <div class="kpi"><strong>Bs. 730.000</strong><span>Presupuesto anual demo</span></div>
        <div class="kpi"><strong>52%</strong><span>Ejecución acumulada</span></div>
        <div class="kpi"><strong>3</strong><span>Partidas activas</span></div>
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class PresupuestoPage {}

@Component({
  selector: 'sis-prestamos-page',
  standalone: true,
  template: `
    <div class="sec-page">
      <h1>Préstamos de expediente</h1>
      <p class="sub">Control de salida física / digital de carpetas (demo).</p>
      <div class="card">
        <table>
          <thead>
            <tr>
              <th>Expediente</th>
              <th>Solicitante interno</th>
              <th>Desde</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>2205</td>
              <td>Franco Ariel Córdova</td>
              <td>06/03/2026</td>
              <td>EN PRÉSTAMO</td>
            </tr>
            <tr>
              <td>1569</td>
              <td>Peter Pablo Velásquez</td>
              <td>01/03/2026</td>
              <td>DEVUELTO</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class PrestamosPage {}

@Component({
  selector: 'sis-usuarios-page',
  standalone: true,
  templateUrl: './usuarios.page.html',
  styleUrl: './secondary.shared.scss',
})
export class UsuariosPage {
  readonly users = FUNCIONARIOS_DEMO
}

@Component({
  selector: 'sis-parametros-page',
  standalone: true,
  template: `
    <div class="sec-page">
      <h1>Parámetros</h1>
      <p class="sub">Configuración demo del prototipo frontend.</p>
      <div class="card">
        <ul>
          <li>SLA confirmación ingreso: <strong>8 horas</strong></li>
          <li>Conducto regular: obligatorio (salvo observación activa)</li>
          <li>Auth: localStorage / sessionStorage (sin backend)</li>
        </ul>
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class ParametrosPage {}

@Component({
  selector: 'sis-procedencias-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="sec-page">
      <h1>Procedencias / Codificación</h1>
      <p class="sub">Apoyo a recepción — sin ampliar SEICU GIS.</p>
      <div class="card form">
        <label>Nº trámite <input [(ngModel)]="numero" name="numero" /></label>
        <label>Zona <input [(ngModel)]="zona" name="zona" /></label>
        <label>Manzana <input [(ngModel)]="manzana" name="manzana" /></label>
        <label>Predio <input [(ngModel)]="predio" name="predio" /></label>
        <button type="button" (click)="ok.set(true)">Guardar (demo)</button>
        @if (ok()) {
          <p class="ok">Código registrado en memoria local del prototipo.</p>
        }
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class ProcedenciasPage {
  numero = '594'
  zona = '004'
  manzana = '0140'
  predio = '005'
  readonly ok = signal(false)
}

@Component({
  selector: 'sis-programar-insp-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="sec-page">
      <h1>Programar Inspección</h1>
      <p class="sub">Agenda técnica de campo (demo).</p>
      <div class="card form">
        <label>Nº trámite <input [(ngModel)]="numero" name="numero" /></label>
        <label>Inspector <input [(ngModel)]="inspector" name="inspector" /></label>
        <label>Fecha <input type="date" [(ngModel)]="fecha" name="fecha" /></label>
        <label>Hora <input type="time" [(ngModel)]="hora" name="hora" /></label>
        <button type="button" (click)="ok.set(true)">Programar</button>
        @if (ok()) {
          <p class="ok">Inspección programada (mock).</p>
        }
      </div>
    </div>
  `,
  styleUrl: './secondary.shared.scss',
})
export class ProgramarInspeccionPage {
  numero = '723'
  inspector = 'Edgar Sánchez Potosí'
  fecha = '2026-03-25'
  hora = '09:00'
  readonly ok = signal(false)
}
