import { Injectable, computed, signal } from '@angular/core'
import type {
  DashboardStats,
  EventoAuditoria,
  Expediente,
  ModoSalida,
  NotificacionItem,
  Observacion,
  PlantillaDocumento,
  PreRegistro,
  Proveido,
  RequisitoDocumento,
  Tramite,
} from './tramite.model'
import { REQUISITOS_POR_TIPO } from './tramite.model'

const SLA_HORAS = 8

const FLUJO_TAREAS = [
  'RECEPCIÓN DE TRÁMITES',
  'REVISION DOCUMENTAL',
  'PROGRAMAR INSPECCIÓN',
  'INSPECCIÓN TÉCNICA',
  'REVISIÓN LEGAL',
  'APROBACIÓN / INFORME',
  'GENERAR DOCUMENTOS',
  'FINALIZACIÓN',
]

function mismoFuncionario(a: string, b: string): boolean {
  const na = a.toLowerCase().replace(/\s+/g, ' ').trim()
  const nb = b.toLowerCase().replace(/\s+/g, ' ').trim()
  if (!na || !nb) return false
  return na === nb || na.includes(nb) || nb.includes(na)
}

function addHours(iso: string, hours: number): string {
  const d = new Date(iso)
  d.setHours(d.getHours() + hours)
  return d.toISOString()
}

function siguienteTarea(actual: string): string | undefined {
  const idx = FLUJO_TAREAS.indexOf(actual)
  if (idx < 0 || idx >= FLUJO_TAREAS.length - 1) return undefined
  return FLUJO_TAREAS[idx + 1]
}

/** Conducto regular: misma tarea (persona) o siguiente en el flujo */
function esDestinoConductoRegular(tareaActual: string, nuevaTarea: string, modo: ModoSalida): boolean {
  if (modo === 'persona') return nuevaTarea === tareaActual
  const next = siguienteTarea(tareaActual)
  return !!next && nuevaTarea === next
}

const solicitantes = {
  elsa: {
    tipoIdentificacion: 'CI' as const,
    identificacion: '4521890',
    nombres: 'ELSA ELIZABET',
    apellidoPaterno: 'MURUCHI',
    apellidoMaterno: 'CRUZ',
    celular: '71234567',
    email: 'elsa@mail.com',
    direccion: 'Av. Las Banderas N° 234',
    departamento: 'Potosí',
    ciudad: 'Potosí',
  },
  antonio: {
    tipoIdentificacion: 'CI' as const,
    identificacion: '3892145',
    nombres: 'ANTONIO',
    apellidoPaterno: 'HUALLPA',
    apellidoMaterno: 'CONDORI',
    celular: '72345678',
    direccion: 'Calle Junín N° 567',
    departamento: 'Potosí',
    ciudad: 'Potosí',
  },
  braulio: {
    tipoIdentificacion: 'CI' as const,
    identificacion: '5123678',
    nombres: 'BRAULIO',
    apellidoPaterno: 'ARCIBIA',
    apellidoMaterno: 'VILLEA',
    celular: '73456789',
    direccion: 'Zona San Pedro Mz. 12',
    departamento: 'Potosí',
    ciudad: 'Potosí',
  },
  jael: {
    tipoIdentificacion: 'CI' as const,
    identificacion: '4235671',
    nombres: 'JAEL CARINA',
    apellidoPaterno: 'COLQUE',
    apellidoMaterno: 'LIMACHI',
    celular: '74567890',
    direccion: 'Av. Circunvalación N° 890',
    departamento: 'Potosí',
    ciudad: 'Potosí',
  },
  maria: {
    tipoIdentificacion: 'CI' as const,
    identificacion: '4987654',
    nombres: 'MARÍA ELENA',
    apellidoPaterno: 'FERNÁNDEZ',
    apellidoMaterno: 'URZAGASTI',
    celular: '75678901',
    direccion: 'Calle Potosí N° 123',
    departamento: 'Potosí',
    ciudad: 'Potosí',
  },
}

@Injectable({ providedIn: 'root' })
export class TramiteMockService {
  private readonly tramitesSignal = signal<Tramite[]>([
    {
      id: 'tr1',
      numero: '2205',
      tipo: 'CERTIFICADO_CATASTRAL',
      tipoLabel: 'Certificado Catastral',
      tareaActual: 'INSPECCIÓN TÉCNICA',
      estado: 'EN_PROCESO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.elsa,
      codigoCatastral: '004-0140-005-01',
      referencia: 'Solicitud certificado registro catastral',
      fojas: 12,
      procedencia: 'VENTANILLA ÚNICA',
      fechaRegistro: '2026-03-01T09:15:00',
      fechaLimite: '2026-03-04T09:15:00',
      funcionarioActual: 'Edgar Sánchez Potosí',
      observacionesCount: 0,
    },
    {
      id: 'tr2',
      numero: '2372',
      tipo: 'CAMBIO_TITULAR',
      tipoLabel: 'Cambio de Titular',
      tareaActual: 'APROBACIÓN / INFORME',
      estado: 'OBSERVADO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.antonio,
      codigoCatastral: '004-0089-012-00',
      referencia: 'Cambio de titular por transferencia',
      fojas: 8,
      procedencia: 'NOTARÍAS',
      fechaRegistro: '2026-02-28T14:30:00',
      fechaLimite: '2026-03-02T14:30:00',
      funcionarioActual: 'Franco Ariel Córdova',
      observacionesCount: 1,
    },
    {
      id: 'tr3',
      numero: '1569',
      tipo: 'NUEVO_REGISTRO',
      tipoLabel: 'Nuevo Registro',
      tareaActual: 'FINALIZACIÓN',
      estado: 'FINALIZADO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.braulio,
      codigoCatastral: '003-0201-003-02',
      referencia: 'Nuevo registro predio San Pedro',
      fojas: 15,
      procedencia: 'VENTANILLA ÚNICA',
      fechaRegistro: '2026-02-15T10:00:00',
      funcionarioActual: 'Ivana Lorena Condy',
      observacionesCount: 0,
    },
    {
      id: 'tr4',
      numero: '2570',
      tipo: 'ACTUALIZACION_MANTENIMIENTO',
      tipoLabel: 'Actualización y Mantenimiento',
      tareaActual: 'DEVOLUCIÓN',
      estado: 'DEVUELTO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.jael,
      codigoCatastral: '005-0034-007-01',
      referencia: 'Actualización datos predio',
      fojas: 6,
      procedencia: 'CONTROL URBANO',
      fechaRegistro: '2026-02-20T11:45:00',
      funcionarioActual: 'Ivana Lorena Condy',
      observacionesCount: 2,
    },
    {
      id: 'tr5',
      numero: '594',
      tipo: 'DIVISION_PARTICION',
      tipoLabel: 'División y Partición',
      tareaActual: 'REVISION DOCUMENTAL',
      estado: 'EN_PROCESO',
      estadoConfirmacion: 'PENDIENTE',
      solicitante: solicitantes.antonio,
      referencia: 'Fraccionamiento predio Junín',
      fojas: 10,
      procedencia: 'VENTANILLA ÚNICA',
      fechaRegistro: '2026-03-05T08:00:00',
      fechaLimite: '2026-03-07T08:00:00',
      fechaLimiteConfirmacion: '2026-12-31T18:00:00',
      funcionarioActual: 'Pedro Alfonzo Condori Fernandez',
      funcionarioAnterior: 'Ivana Lorena Condy Aguilar',
      observacionesCount: 0,
    },
    {
      id: 'tr6',
      numero: '723',
      tipo: 'FUSION',
      tipoLabel: 'Fusión',
      tareaActual: 'PROGRAMAR INSPECCIÓN',
      estado: 'EN_PROCESO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.elsa,
      codigoCatastral: '002-0156-002-00',
      referencia: 'Fusión de predios zona central',
      fojas: 9,
      procedencia: 'VENTANILLA ÚNICA',
      fechaRegistro: '2026-03-02T16:20:00',
      funcionarioActual: 'Ivana Lorena Condy',
      observacionesCount: 0,
    },
    {
      id: 'tr7',
      numero: '3102',
      tipo: 'CORRESPONDENCIA_GENERAL',
      tipoLabel: 'Correspondencia General',
      tareaActual: 'APROBACIÓN / INFORME',
      estado: 'DERIVADO',
      estadoConfirmacion: 'CONFIRMADO',
      solicitante: solicitantes.maria,
      referencia: 'Memorial solicitud información',
      fojas: 4,
      procedencia: 'CONTROL URBANO',
      fechaRegistro: '2026-03-04T10:30:00',
      funcionarioActual: 'Peter Pablo Velásquez',
      observacionesCount: 0,
      derivadoDe: 'Jefatura Control Urbano',
    },
    {
      id: 'tr8',
      numero: '1890',
      tipo: 'SOLICITUD_DATOS_TECNICOS',
      tipoLabel: 'Solicitud de Datos Técnicos',
      tareaActual: 'INSPECCIÓN TÉCNICA',
      estado: 'BLOQUEADO',
      estadoConfirmacion: 'VENCIDO',
      solicitante: solicitantes.braulio,
      codigoCatastral: '001-0078-011-00',
      referencia: 'Venta información gráfica',
      fojas: 7,
      procedencia: 'NOTARÍAS',
      fechaRegistro: '2026-03-03T13:00:00',
      fechaLimite: '2026-03-03T21:00:00',
      fechaLimiteConfirmacion: '2026-03-03T21:00:00',
      funcionarioActual: 'Edgar Sánchez Potosí',
      funcionarioAnterior: 'Franco Ariel Córdova',
      observacionesCount: 0,
    },
  ])

  private readonly observacionesSignal = signal<Observacion[]>([
    {
      id: 'obs1',
      tramiteId: 'tr2',
      numeroTramite: '2372',
      tipo: 'LEGAL',
      texto: 'NO PRESENTA FOTOCOPIA DE CARNET DE IDENTIDAD',
      recomendacion: 'DEBE PRESENTAR LA FOTOCOPIA DE CI',
      funcionario: 'Franco Ariel Córdova',
      fecha: '2026-03-01T10:30:00',
      resuelta: false,
    },
    {
      id: 'obs2',
      tramiteId: 'tr4',
      numeroTramite: '2570',
      tipo: 'TECNICA',
      texto: 'DISCREPANCIA EN SUPERFICIE DEL PREDIO (PLANO VS TESTIMONIO)',
      recomendacion: 'PRESENTAR PLANO CORREGIDO CON MEDICIONES ACTUALIZADAS',
      funcionario: 'Edgar Sánchez Potosí',
      fecha: '2026-02-22T14:00:00',
      resuelta: false,
    },
    {
      id: 'obs3',
      tramiteId: 'tr4',
      numeroTramite: '2570',
      tipo: 'INTERNA',
      texto: 'FALTA FIRMA DEL SOLICITANTE EN FORMULARIO',
      recomendacion: 'SOLICITAR FIRMA EN RECEPCIÓN',
      funcionario: 'Jorge Gustavo Vargas',
      fecha: '2026-02-21T09:15:00',
      resuelta: false,
    },
  ])

  private readonly expedientesSignal = signal<Expediente[]>([
    {
      id: 'exp1',
      tramiteId: 'tr1',
      numeroTramite: '2205',
      titulo: 'Expediente 2205 — Certificado Catastral',
      fechaCreacion: '2026-03-01T09:15:00',
      documentos: [
        { id: 'd1', nombre: 'Hoja de ruta.pdf', tipo: 'Ruta', tamano: '0.4 MB', version: 1, fecha: '2026-03-01' },
        { id: 'd2', nombre: 'Fotocopia CI.pdf', tipo: 'Identidad', tamano: '0.3 MB', version: 1, fecha: '2026-03-01' },
        { id: 'd3', nombre: 'Testimonio propiedad.pdf', tipo: 'Legal', tamano: '1.1 MB', version: 1, fecha: '2026-03-01' },
      ],
    },
    {
      id: 'exp2',
      tramiteId: 'tr2',
      numeroTramite: '2372',
      titulo: 'Expediente 2372 — Cambio de Titular',
      fechaCreacion: '2026-02-28T14:30:00',
      documentos: [
        { id: 'd4', nombre: 'Minuta transferencia.pdf', tipo: 'Legal', tamano: '2.1 MB', version: 2, fecha: '2026-02-28' },
        { id: 'd5', nombre: 'Formulario solicitud.pdf', tipo: 'Formulario', tamano: '0.5 MB', version: 1, fecha: '2026-02-28' },
      ],
    },
  ])

  private readonly proveidosSignal = signal<Proveido[]>([
    {
      id: 'pr1',
      tramiteId: 'tr1',
      texto: 'Derivar a inspección técnica para verificación de predio.',
      funcionario: 'Analida Maruchi Morales',
      fecha: '2026-03-01T11:00:00',
    },
    {
      id: 'pr2',
      tramiteId: 'tr2',
      texto: 'Observado legalmente. Esperar subsanación del solicitante.',
      funcionario: 'Franco Ariel Córdova',
      fecha: '2026-03-01T10:35:00',
    },
  ])

  private readonly preRegistrosSignal = signal<PreRegistro[]>([
    {
      id: 'pre1',
      codigo: 'PR-2026-014',
      tipo: 'CORRESPONDENCIA_GENERAL',
      tipoLabel: 'Correspondencia general',
      solicitanteNombre: 'CARLOS MENDOZA ROJAS',
      solicitanteCi: '5678123',
      email: 'carlos.m@mail.com',
      celular: '70112233',
      referencia: 'Nota solicitud de copias certificadas',
      estado: 'PENDIENTE_VALIDACION',
      fecha: '2026-03-06T08:40:00',
      adjuntos: 2,
    },
    {
      id: 'pre2',
      codigo: 'PR-2026-015',
      tipo: 'CERTIFICADO_CATASTRAL',
      tipoLabel: 'Certificado / Constancia',
      solicitanteNombre: 'ANA LUCIA QUISPE',
      solicitanteCi: '6789012',
      email: 'ana.q@mail.com',
      celular: '71223344',
      referencia: 'Pre-solicitud de constancia documental',
      estado: 'BORRADOR',
      fecha: '2026-03-06T10:15:00',
      adjuntos: 1,
    },
    {
      id: 'pre3',
      codigo: 'PR-2026-011',
      tipo: 'ACTUALIZACION_MANTENIMIENTO',
      tipoLabel: 'Actualización de expediente',
      solicitanteNombre: 'ROBERTO SALINAS',
      solicitanteCi: '3456789',
      email: 'r.salinas@mail.com',
      celular: '72334455',
      referencia: 'Actualización de anexos del expediente',
      estado: 'CONVERTIDO',
      fecha: '2026-03-04T16:00:00',
      adjuntos: 3,
    },
  ])

  private readonly plantillasSignal = signal<PlantillaDocumento[]>([
    {
      id: 'pl1',
      nombre: 'Hoja de ruta',
      categoria: 'HOJA_RUTA',
      descripcion: 'Documento de seguimiento interno del trámite.',
      formato: 'PDF',
      version: 3,
      actualizado: '2026-02-10',
    },
    {
      id: 'pl2',
      nombre: 'Cargo de recepción',
      categoria: 'CARGO',
      descripcion: 'Acuse de recepción de documentos en ventanilla.',
      formato: 'PDF',
      version: 2,
      actualizado: '2026-01-22',
    },
    {
      id: 'pl3',
      nombre: 'Constancia de trámite',
      categoria: 'CONSTANCIA',
      descripcion: 'Constancia de inicio o estado del expediente.',
      formato: 'PDF',
      version: 1,
      actualizado: '2026-02-01',
    },
    {
      id: 'pl4',
      nombre: 'Oficio de respuesta',
      categoria: 'OFICIO',
      descripcion: 'Plantilla institucional para respuestas formales.',
      formato: 'DOCX',
      version: 4,
      actualizado: '2026-03-01',
    },
    {
      id: 'pl5',
      nombre: 'Acta de revisión documental',
      categoria: 'ACTA',
      descripcion: 'Acta de verificación de requisitos del expediente.',
      formato: 'PDF',
      version: 2,
      actualizado: '2026-02-18',
    },
  ])

  private readonly auditoriaSignal = signal<EventoAuditoria[]>([
    {
      id: 'au1',
      fecha: '2026-03-06T09:12:00',
      actor: 'Pedro Alfonzo Condori Fernandez',
      accion: 'REASIGNACIÓN',
      entidad: 'Trámite #2205',
      detalle: 'Reasignado a Edgar Sánchez Potosí — motivo: redistribución de carga',
      severidad: 'warn',
    },
    {
      id: 'au2',
      fecha: '2026-03-06T08:50:00',
      actor: 'Analida Maruchi Morales',
      accion: 'ADJUNTO',
      entidad: 'Expediente #2205',
      detalle: 'Subió Fotocopia CI.pdf (v1)',
      severidad: 'info',
    },
    {
      id: 'au3',
      fecha: '2026-03-05T17:20:00',
      actor: 'Franco Ariel Córdova',
      accion: 'OBSERVACIÓN',
      entidad: 'Trámite #2372',
      detalle: 'Observación LEGAL registrada',
      severidad: 'warn',
    },
    {
      id: 'au4',
      fecha: '2026-03-05T11:05:00',
      actor: 'Sistema',
      accion: 'SLA',
      entidad: 'Trámite #1890',
      detalle: 'Plazo de confirmación vencido — estado BLOQUEADO',
      severidad: 'critical',
    },
    {
      id: 'au5',
      fecha: '2026-03-04T16:10:00',
      actor: 'Jorge Gustavo Vargas',
      accion: 'PRE-REGISTRO',
      entidad: 'PR-2026-011',
      detalle: 'Pre-registro convertido a trámite formal',
      severidad: 'info',
    },
  ])

  private readonly notificacionesSignal = signal<NotificacionItem[]>([
    {
      id: 'n1',
      titulo: 'SLA por vencer',
      mensaje: 'Trámite #594 tiene plazo en menos de 24 h.',
      fecha: '2026-03-06T07:30:00',
      leida: false,
      tipo: 'sla',
      link: '/app/tramites/594',
    },
    {
      id: 'n2',
      titulo: 'Nueva asignación',
      mensaje: 'Se le asignó el trámite #2205 — Inspección técnica.',
      fecha: '2026-03-06T09:15:00',
      leida: false,
      tipo: 'asignacion',
      link: '/app/tramites/2205',
    },
    {
      id: 'n3',
      titulo: 'Observación registrada',
      mensaje: 'Trámite #2372 quedó OBSERVADO (LEGAL).',
      fecha: '2026-03-05T17:22:00',
      leida: true,
      tipo: 'observacion',
      link: '/app/tramites/2372',
    },
    {
      id: 'n4',
      titulo: 'Pre-registro pendiente',
      mensaje: 'PR-2026-014 espera validación en recepción.',
      fecha: '2026-03-06T08:42:00',
      leida: false,
      tipo: 'sistema',
      link: '/app/preregistro',
    },
  ])

  readonly tramites = this.tramitesSignal.asReadonly()
  readonly observaciones = this.observacionesSignal.asReadonly()
  readonly expedientes = this.expedientesSignal.asReadonly()
  readonly proveidos = this.proveidosSignal.asReadonly()
  readonly preRegistros = this.preRegistrosSignal.asReadonly()
  readonly plantillas = this.plantillasSignal.asReadonly()
  readonly auditoria = this.auditoriaSignal.asReadonly()
  readonly notificaciones = this.notificacionesSignal.asReadonly()

  readonly notificacionesNoLeidas = computed(
    () => this.notificacionesSignal().filter((n) => !n.leida).length,
  )

  readonly stats = computed<DashboardStats>(() => {
    const list = this.tramitesSignal()
    return {
      enProceso: list.filter((t) => t.estado === 'EN_PROCESO' || t.estado === 'DERIVADO').length,
      observados: list.filter((t) => t.estado === 'OBSERVADO').length,
      confirmacionVencida: list.filter((t) => t.estado === 'BLOQUEADO').length,
      finalizados: list.filter((t) => t.estado === 'FINALIZADO').length,
      inspeccionesPend: list.filter((t) => t.tareaActual.includes('INSPECCIÓN') && t.estado === 'EN_PROCESO').length,
    }
  })

  readonly recientes = computed(() =>
    [...this.tramitesSignal()]
      .sort((a, b) => b.fechaRegistro.localeCompare(a.fechaRegistro))
      .slice(0, 8),
  )

  readonly observacionesActivas = computed(() =>
    this.observacionesSignal().filter((o) => !o.resuelta),
  )

  readonly derivados = computed(() =>
    this.tramitesSignal().filter((t) => t.estado === 'DERIVADO' || !!t.derivadoDe),
  )

  readonly tareasPendientes = computed(() =>
    this.tramitesSignal().filter(
      (t) => t.estado === 'EN_PROCESO' || t.estado === 'OBSERVADO' || t.estado === 'BLOQUEADO',
    ),
  )

  getByNumero(numero: string): Tramite | undefined {
    return this.tramitesSignal().find((t) => t.numero === numero)
  }

  getById(id: string): Tramite | undefined {
    return this.tramitesSignal().find((t) => t.id === id)
  }

  search(params: {
    criterio?: string
    valor?: string
  }): Tramite[] {
    const valor = (params.valor ?? '').trim().toLowerCase()
    if (!valor) return this.tramitesSignal()
    return this.tramitesSignal().filter((t) => {
      if (params.criterio === 'numero') return t.numero.includes(valor)
      if (params.criterio === 'ci') return t.solicitante.identificacion.includes(valor)
      if (params.criterio === 'referencia') return t.referencia.toLowerCase().includes(valor)
      if (params.criterio === 'nombre') {
        const nombre = `${t.solicitante.apellidoPaterno} ${t.solicitante.apellidoMaterno ?? ''} ${t.solicitante.nombres}`.toLowerCase()
        return nombre.includes(valor)
      }
      return (
        t.numero.includes(valor) ||
        t.solicitante.identificacion.includes(valor) ||
        `${t.solicitante.apellidoPaterno} ${t.solicitante.nombres}`.toLowerCase().includes(valor)
      )
    })
  }

  observacionesDe(tramiteId: string): Observacion[] {
    return this.observacionesSignal().filter((o) => o.tramiteId === tramiteId)
  }

  proveidosDe(tramiteId: string): Proveido[] {
    return this.proveidosSignal().filter((p) => p.tramiteId === tramiteId)
  }

  expedienteDe(tramiteId: string): Expediente | undefined {
    return this.expedientesSignal().find((e) => e.tramiteId === tramiteId)
  }

  formatSolicitante(t: Tramite): string {
    const s = t.solicitante
    return `${s.apellidoPaterno} ${s.apellidoMaterno ?? ''} ${s.nombres}`.replace(/\s+/g, ' ').trim()
  }

  private lastError: string | null = null
  private lastMessage: string | null = null

  clearFeedback(): void {
    this.lastError = null
    this.lastMessage = null
  }

  getLastError(): string | null {
    return this.lastError
  }

  getLastMessage(): string | null {
    return this.lastMessage
  }

  addTramite(partial: Omit<Tramite, 'id' | 'numero' | 'estado' | 'estadoConfirmacion' | 'observacionesCount' | 'fechaRegistro'>): Tramite {
    const numero = String(3200 + this.tramitesSignal().length)
    const fecha = new Date().toISOString()
    const created: Tramite = {
      ...partial,
      id: `tr${Date.now()}`,
      numero,
      estado: 'EN_PROCESO',
      estadoConfirmacion: 'CONFIRMADO',
      observacionesCount: 0,
      fechaRegistro: fecha,
      tareaActual: partial.tareaActual || 'RECEPCIÓN DE TRÁMITES',
    }
    this.tramitesSignal.update((list) => [created, ...list])
    this.expedientesSignal.update((list) => [
      {
        id: `exp${Date.now()}`,
        tramiteId: created.id,
        numeroTramite: created.numero,
        titulo: `Expediente Trámite ${created.numero} — ${created.tipoLabel}`,
        fechaCreacion: fecha,
        documentos: [
          {
            id: `d${Date.now()}`,
            nombre: 'Acta de recepción.pdf',
            tipo: 'Recepción',
            tamano: '0.1 MB',
            version: 1,
            fecha: fecha.slice(0, 10),
          },
        ],
      },
      ...list,
    ])
    this.pushAudit({
      actor: created.funcionarioActual,
      accion: 'RECEPCIÓN',
      entidad: `Trámite #${created.numero}`,
      detalle: 'Alta en recepción — custodia auto-confirmada',
      severidad: 'info',
    })
    this.lastError = null
    this.lastMessage = `Trámite ${created.numero} registrado. Expediente digital creado.`
    return created
  }

  addObservacion(obs: Omit<Observacion, 'id' | 'fecha' | 'resuelta'>): string | null {
    this.syncVencidos()
    const t = this.getById(obs.tramiteId)
    if (!t) return 'Trámite no encontrado.'
    if (t.estadoConfirmacion !== 'CONFIRMADO')
      return 'Solo puede observar con custodia confirmada.'
    if (!mismoFuncionario(t.funcionarioActual, obs.funcionario) && !obs.funcionario.toLowerCase().includes('admin'))
      return 'Solo el custodio actual puede registrar observaciones.'
    if ((obs.tipo === 'LEGAL' || obs.tipo === 'INTERNA') && !obs.recomendacion.trim())
      return 'LEGAL e INTERNA exigen recomendación obligatoria.'

    this.observacionesSignal.update((list) => [
      {
        ...obs,
        id: `obs${Date.now()}`,
        fecha: new Date().toISOString(),
        resuelta: false,
      },
      ...list,
    ])
    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id === obs.tramiteId
          ? { ...item, estado: 'OBSERVADO' as const, observacionesCount: item.observacionesCount + 1 }
          : item,
      ),
    )
    this.pushAudit({
      actor: obs.funcionario,
      accion: 'OBSERVACIÓN',
      entidad: `Trámite #${obs.numeroTramite}`,
      detalle: obs.texto,
      severidad: 'warn',
    })
    this.lastError = null
    this.lastMessage = `Observación ${obs.tipo} registrada en trámite ${obs.numeroTramite}`
    return null
  }

  requisitosDe(tramite: Tramite): RequisitoDocumento[] {
    const base = REQUISITOS_POR_TIPO[tramite.tipo] ?? REQUISITOS_POR_TIPO['DEFAULT']
    const exp = this.expedienteDe(tramite.id)
    const tiposPresentes = new Set((exp?.documentos ?? []).map((d) => d.tipo.toLowerCase()))
    return base.map((r) => ({
      ...r,
      cumplido:
        tiposPresentes.has(r.tipoDocumento.toLowerCase()) ||
        (exp?.documentos.some((d) => d.nombre.toLowerCase().includes(r.etiqueta.split(' ')[0].toLowerCase())) ??
          false),
    }))
  }

  slaClass(tramite: Tramite): 'ok' | 'warn' | 'danger' | 'none' {
    if (!tramite.fechaLimite || tramite.estado === 'FINALIZADO') return 'none'
    const ms = new Date(tramite.fechaLimite).getTime() - Date.now()
    const dias = ms / (1000 * 60 * 60 * 24)
    if (dias < 0 || tramite.estado === 'BLOQUEADO') return 'danger'
    if (dias <= 1) return 'warn'
    return 'ok'
  }

  diasRestantes(tramite: Tramite): number | null {
    if (!tramite.fechaLimite) return null
    return Math.ceil((new Date(tramite.fechaLimite).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
  }

  reasignar(tramiteId: string, funcionario: string, motivo: string): void {
    const t = this.getById(tramiteId)
    if (!t) return
    this.tramitesSignal.update((list) =>
      list.map((item) => (item.id === tramiteId ? { ...item, funcionarioActual: funcionario } : item)),
    )
    this.pushAudit({
      actor: 'Pedro Alfonzo Condori Fernandez',
      accion: 'REASIGNACIÓN',
      entidad: `Trámite #${t.numero}`,
      detalle: `Reasignado a ${funcionario} — ${motivo}`,
      severidad: 'warn',
    })
    this.notificacionesSignal.update((list) => [
      {
        id: `n${Date.now()}`,
        titulo: 'Tarea reasignada',
        mensaje: `Trámite #${t.numero} asignado a ${funcionario}.`,
        fecha: new Date().toISOString(),
        leida: false,
        tipo: 'asignacion',
        link: `/app/tramites/${t.numero}`,
      },
      ...list,
    ])
  }

  convertirPreRegistro(id: string): Tramite | undefined {
    const pre = this.preRegistrosSignal().find((p) => p.id === id)
    if (!pre || pre.estado !== 'PENDIENTE_VALIDACION') return undefined
    this.preRegistrosSignal.update((list) =>
      list.map((p) => (p.id === id ? { ...p, estado: 'CONVERTIDO' as const } : p)),
    )
    const created = this.addTramite({
      tipo: pre.tipo,
      tipoLabel: pre.tipoLabel,
      tareaActual: 'RECEPCIÓN DE TRÁMITES',
      solicitante: {
        tipoIdentificacion: 'CI',
        identificacion: pre.solicitanteCi,
        nombres: pre.solicitanteNombre.split(' ').slice(-2).join(' ') || pre.solicitanteNombre,
        apellidoPaterno: pre.solicitanteNombre.split(' ')[0] ?? 'SOLICITANTE',
        celular: pre.celular,
        email: pre.email,
        direccion: 'Por completar en recepción',
        departamento: 'Potosí',
        ciudad: 'Potosí',
      },
      referencia: pre.referencia,
      fojas: pre.adjuntos,
      procedencia: 'PRE-REGISTRO',
      funcionarioActual: 'Pedro Alfonzo Condori Fernandez',
    })
    this.pushAudit({
      actor: 'Pedro Alfonzo Condori Fernandez',
      accion: 'PRE-REGISTRO',
      entidad: pre.codigo,
      detalle: `Convertido a trámite #${created.numero}`,
      severidad: 'info',
    })
    return created
  }

  marcarNotificacionLeida(id: string): void {
    this.notificacionesSignal.update((list) =>
      list.map((n) => (n.id === id ? { ...n, leida: true } : n)),
    )
  }

  marcarTodasLeidas(): void {
    this.notificacionesSignal.update((list) => list.map((n) => ({ ...n, leida: true })))
  }

  addProveido(tramiteId: string, texto: string, funcionario: string): void {
    this.proveidosSignal.update((list) => [
      {
        id: `pr${Date.now()}`,
        tramiteId,
        texto,
        funcionario,
        fecha: new Date().toISOString(),
      },
      ...list,
    ])
  }

  avanzarTramite(tramiteId: string): void {
    const t = this.getById(tramiteId)
    if (!t) return
    const idx = FLUJO_TAREAS.indexOf(t.tareaActual)
    const next = idx >= 0 && idx < FLUJO_TAREAS.length - 1 ? FLUJO_TAREAS[idx + 1] : 'FINALIZACIÓN'
    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id === tramiteId
          ? {
              ...item,
              tareaActual: next,
              estado: next === 'FINALIZACIÓN' ? ('FINALIZADO' as const) : item.estado,
            }
          : item,
      ),
    )
    this.pushAudit({
      actor: t.funcionarioActual,
      accion: 'AVANCE',
      entidad: `Trámite #${t.numero}`,
      detalle: `Avanzó a ${next}`,
      severidad: 'info',
    })
  }

  syncVencidos(): void {
    const now = Date.now()
    this.tramitesSignal.update((list) =>
      list.map((t) => {
        if (t.estadoConfirmacion !== 'PENDIENTE' || !t.fechaLimiteConfirmacion) return t
        if (new Date(t.fechaLimiteConfirmacion).getTime() > now) return t
        return {
          ...t,
          estadoConfirmacion: 'VENCIDO' as const,
          estado: t.estado === 'FINALIZADO' || t.estado === 'DEVUELTO' ? t.estado : ('BLOQUEADO' as const),
        }
      }),
    )
  }

  confirmarIngreso(tramiteId: string, funcionario: string, esAdmin = false): boolean {
    this.syncVencidos()
    const t = this.getById(tramiteId)
    if (!t) {
      this.lastError = 'Trámite no encontrado.'
      return false
    }
    if (!mismoFuncionario(t.funcionarioActual, funcionario) && !esAdmin) {
      this.lastError = 'Solo el custodio asignado puede confirmar el ingreso.'
      return false
    }
    if (t.estadoConfirmacion === 'CONFIRMADO') {
      this.lastError = 'El ingreso ya está confirmado.'
      return false
    }
    if (t.estadoConfirmacion === 'VENCIDO' || t.estado === 'BLOQUEADO') {
      this.lastError = 'Confirmación vencida (SLA 8 h). Solicite reenvío al funcionario anterior.'
      return false
    }
    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id !== tramiteId
          ? item
          : {
              ...item,
              estadoConfirmacion: 'CONFIRMADO' as const,
              estado: item.estado === 'BLOQUEADO' ? ('EN_PROCESO' as const) : item.estado,
            },
      ),
    )
    this.pushAudit({
      actor: funcionario,
      accion: 'CONFIRMACIÓN',
      entidad: `Trámite #${t.numero}`,
      detalle: 'Ingreso confirmado (custodia asumida)',
      severidad: 'info',
    })
    this.lastError = null
    this.lastMessage = `Ingreso confirmado — trámite ${t.numero}`
    return true
  }

  enviarSalida(input: {
    tramiteId: string
    modo: ModoSalida
    destinoTarea?: string
    destinoFuncionario: string
    justificacion?: string
    actor: string
    esAdmin?: boolean
  }): boolean {
    this.syncVencidos()
    const t = this.getById(input.tramiteId)
    if (!t) {
      this.lastError = 'Trámite no encontrado.'
      return false
    }
    if (!mismoFuncionario(t.funcionarioActual, input.actor) && !input.esAdmin) {
      this.lastError = 'Solo el custodio puede enviar el trámite.'
      return false
    }
    if (t.estadoConfirmacion !== 'CONFIRMADO') {
      this.lastError = 'Debe confirmar el ingreso antes de enviar (custodia).'
      return false
    }
    if (t.estado === 'BLOQUEADO' || t.estado === 'FINALIZADO') {
      this.lastError = 'El trámite no admite salida en su estado actual.'
      return false
    }

    const nuevaTarea =
      input.modo === 'persona'
        ? t.tareaActual
        : input.destinoTarea || siguienteTarea(t.tareaActual) || t.tareaActual

    if (!esDestinoConductoRegular(t.tareaActual, nuevaTarea, input.modo)) {
      const tieneObs = this.observacionesSignal().some((o) => o.tramiteId === t.id && !o.resuelta)
      if (!tieneObs) {
        this.lastError =
          'USTED DEBE REGISTRAR EL PORQUÉ SE ESTÁ INTERRUMPIENDO EL NORMAL PROCEDIMIENTO. Registre una observación antes de salir fuera del conducto regular.'
        return false
      }
    }

    const fecha = new Date().toISOString()
    const auto = input.destinoFuncionario === input.actor
    const fechaLimite = addHours(fecha, SLA_HORAS)

    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id !== input.tramiteId
          ? item
          : {
              ...item,
              tareaActual: nuevaTarea,
              funcionarioAnterior: input.actor,
              funcionarioActual: input.destinoFuncionario,
              fechaLimiteConfirmacion: fechaLimite,
              fechaLimite,
              estadoConfirmacion: auto ? ('CONFIRMADO' as const) : ('PENDIENTE' as const),
              estado: 'EN_PROCESO' as const,
            },
      ),
    )
    this.pushAudit({
      actor: input.actor,
      accion: input.modo === 'persona' ? 'REMISIÓN' : 'SALIDA',
      entidad: `Trámite #${t.numero}`,
      detalle: input.justificacion
        ? `Envío (${input.modo}): ${input.justificacion}`
        : `Envío (${input.modo}) a ${input.destinoFuncionario}`,
      severidad: 'info',
    })
    this.lastError = null
    this.lastMessage = auto
      ? `Salida registrada y auto-confirmada hacia ${input.destinoFuncionario}`
      : `Salida registrada. Destinatario debe confirmar en ≤ ${SLA_HORAS} h`
    return true
  }

  reenviarSiVencido(tramiteId: string, actor: string, esJefeOAdmin = false): boolean {
    this.syncVencidos()
    const t = this.getById(tramiteId)
    if (!t) {
      this.lastError = 'Trámite no encontrado.'
      return false
    }
    if (t.estadoConfirmacion !== 'VENCIDO' && t.estado !== 'BLOQUEADO') {
      this.lastError = 'Solo se reenvía si la confirmación está vencida.'
      return false
    }
    const puede =
      esJefeOAdmin ||
      mismoFuncionario(actor, t.funcionarioAnterior ?? '') ||
      mismoFuncionario(actor, t.funcionarioActual)
    if (!puede) {
      this.lastError = 'Solo el remitente anterior o un jefe puede reenviar.'
      return false
    }
    const fecha = new Date().toISOString()
    const fechaLimite = addHours(fecha, SLA_HORAS)
    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id !== tramiteId
          ? item
          : {
              ...item,
              estadoConfirmacion: 'PENDIENTE' as const,
              estado: 'EN_PROCESO' as const,
              fechaLimiteConfirmacion: fechaLimite,
              fechaLimite,
            },
      ),
    )
    this.pushAudit({
      actor,
      accion: 'REENVIADO',
      entidad: `Trámite #${t.numero}`,
      detalle: 'Reenvío tras vencimiento de confirmación (8 h)',
      severidad: 'warn',
    })
    this.lastError = null
    this.lastMessage = `Reenvío registrado — trámite ${t.numero}. Nuevo SLA 8 h.`
    return true
  }

  concluir(input: {
    tramiteId: string
    tipo: 'CONCLUSION' | 'DEVOLUCION'
    destino: string
    motivo: string
    actor: string
  }): boolean {
    this.syncVencidos()
    const t = this.getById(input.tramiteId)
    if (!t) {
      this.lastError = 'Trámite no encontrado.'
      return false
    }
    if (t.estadoConfirmacion !== 'CONFIRMADO') {
      this.lastError = 'Debe tener custodia confirmada para concluir o devolver.'
      return false
    }
    if (!input.motivo.trim() && input.tipo === 'DEVOLUCION') {
      this.lastError = 'La devolución exige motivo.'
      return false
    }
    const esConclusion = input.tipo === 'CONCLUSION'
    this.tramitesSignal.update((list) =>
      list.map((item) =>
        item.id !== input.tramiteId
          ? item
          : {
              ...item,
              estado: esConclusion ? ('FINALIZADO' as const) : ('DEVUELTO' as const),
              tareaActual: esConclusion ? 'FINALIZACIÓN' : 'DEVOLUCIÓN',
              estadoConfirmacion: 'CONFIRMADO' as const,
            },
      ),
    )
    this.pushAudit({
      actor: input.actor,
      accion: esConclusion ? 'CONCLUSIÓN' : 'DEVOLUCIÓN',
      entidad: `Trámite #${t.numero}`,
      detalle: esConclusion
        ? `Conclusión → ${input.destino}`
        : `Devolución → ${input.destino}: ${input.motivo}`,
      severidad: esConclusion ? 'info' : 'warn',
    })
    this.lastError = null
    this.lastMessage = esConclusion
      ? `Trámite ${t.numero} concluido`
      : `Trámite ${t.numero} devuelto — motivo registrado`
    return true
  }

  private pushAudit(event: Omit<EventoAuditoria, 'id' | 'fecha'>): void {
    this.auditoriaSignal.update((list) => [
      {
        ...event,
        id: `au${Date.now()}`,
        fecha: new Date().toISOString(),
      },
      ...list,
    ])
  }
}
