export type EstadoTramite =
  | 'EN_PROCESO'
  | 'OBSERVADO'
  | 'DERIVADO'
  | 'FINALIZADO'
  | 'DEVUELTO'
  | 'BLOQUEADO'

/** Custodia: confirmación de ingreso (SLA 8 h) */
export type EstadoConfirmacion = 'CONFIRMADO' | 'PENDIENTE' | 'VENCIDO'

export type ModoSalida = 'tarea' | 'unidad' | 'persona'

export type TipoObservacion = 'TECNICA' | 'LEGAL' | 'INTERNA' | 'INSTRUCCION'

/** Tipos de trámite SEICU (módulo Workflow) */
export type TipoTramiteSeicu =
  | 'CERTIFICADO_CATASTRAL'
  | 'NUEVO_REGISTRO'
  | 'CORRESPONDENCIA_GENERAL'
  | 'SOLICITUD_DATOS_TECNICOS'
  | 'CAMBIO_TITULAR'
  | 'DIVISION_PARTICION'
  | 'FUSION'
  | 'ACTUALIZACION_MANTENIMIENTO'

export interface Solicitante {
  tipoIdentificacion: 'CI' | 'NIT' | 'PASAPORTE'
  identificacion: string
  nombres: string
  apellidoPaterno: string
  apellidoMaterno?: string
  celular: string
  email?: string
  direccion: string
  departamento: string
  ciudad: string
}

export interface Tramite {
  id: string
  numero: string
  tipo: TipoTramiteSeicu
  tipoLabel: string
  tareaActual: string
  estado: EstadoTramite
  estadoConfirmacion: EstadoConfirmacion
  solicitante: Solicitante
  apoderadoNombre?: string
  codigoCatastral?: string
  referencia: string
  fojas: number
  procedencia: string
  fechaRegistro: string
  fechaLimite?: string
  fechaLimiteConfirmacion?: string
  funcionarioActual: string
  funcionarioAnterior?: string
  observacionesCount: number
  derivadoDe?: string
}

export interface Observacion {
  id: string
  tramiteId: string
  numeroTramite: string
  tipo: TipoObservacion
  texto: string
  recomendacion: string
  funcionario: string
  fecha: string
  resuelta: boolean
}

export interface ExpedienteDoc {
  id: string
  nombre: string
  tipo: string
  tamano: string
  version: number
  fecha: string
}

export interface Expediente {
  id: string
  tramiteId: string
  numeroTramite: string
  titulo: string
  documentos: ExpedienteDoc[]
  fechaCreacion: string
}

export interface Proveido {
  id: string
  tramiteId: string
  texto: string
  funcionario: string
  fecha: string
}

export interface DashboardStats {
  enProceso: number
  observados: number
  confirmacionVencida: number
  finalizados: number
  inspeccionesPend: number
}

/** Checklist documental por tipo de trámite (sin datos catastrales) */
export interface RequisitoDocumento {
  id: string
  etiqueta: string
  obligatorio: boolean
  cumplido: boolean
  tipoDocumento: string
}

export type EstadoPreRegistro = 'BORRADOR' | 'PENDIENTE_VALIDACION' | 'CONVERTIDO' | 'RECHAZADO'

export interface PreRegistro {
  id: string
  codigo: string
  tipo: TipoTramiteSeicu
  tipoLabel: string
  solicitanteNombre: string
  solicitanteCi: string
  email: string
  celular: string
  referencia: string
  estado: EstadoPreRegistro
  fecha: string
  adjuntos: number
}

export interface PlantillaDocumento {
  id: string
  nombre: string
  categoria: 'HOJA_RUTA' | 'CARGO' | 'CONSTANCIA' | 'OFICIO' | 'ACTA'
  descripcion: string
  formato: 'PDF' | 'DOCX'
  version: number
  actualizado: string
}

export interface EventoAuditoria {
  id: string
  fecha: string
  actor: string
  accion: string
  entidad: string
  detalle: string
  severidad: 'info' | 'warn' | 'critical'
}

export interface NotificacionItem {
  id: string
  titulo: string
  mensaje: string
  fecha: string
  leida: boolean
  tipo: 'sla' | 'asignacion' | 'observacion' | 'sistema'
  link?: string
}

export interface AccionFlujo {
  id: string
  label: string
  severity: 'primary' | 'success' | 'warn' | 'secondary' | 'danger'
  descripcion: string
}

export const ACCIONES_FLUJO_DEMO: AccionFlujo[] = [
  { id: 'avanzar', label: 'Avanzar tarea', severity: 'primary', descripcion: 'Envía el trámite a la siguiente fase del flujo.' },
  { id: 'observar', label: 'Observar', severity: 'warn', descripcion: 'Registra observación y detiene el avance hasta subsanar.' },
  { id: 'derivar', label: 'Derivar', severity: 'secondary', descripcion: 'Deriva a otra unidad o funcionario.' },
  { id: 'finalizar', label: 'Finalizar', severity: 'success', descripcion: 'Cierra el trámite y genera constancia.' },
]

export const REQUISITOS_POR_TIPO: Record<string, Omit<RequisitoDocumento, 'cumplido'>[]> = {
  CERTIFICADO_CATASTRAL: [
    { id: 'r1', etiqueta: 'Fotocopia CI del solicitante', obligatorio: true, tipoDocumento: 'Identidad' },
    { id: 'r2', etiqueta: 'Formulario de solicitud firmado', obligatorio: true, tipoDocumento: 'Formulario' },
    { id: 'r3', etiqueta: 'Documento de propiedad / testimonio', obligatorio: true, tipoDocumento: 'Legal' },
    { id: 'r4', etiqueta: 'Poder notarial (si hay apoderado)', obligatorio: false, tipoDocumento: 'Legal' },
  ],
  CORRESPONDENCIA_GENERAL: [
    { id: 'r5', etiqueta: 'Memorial o nota original', obligatorio: true, tipoDocumento: 'Correspondencia' },
    { id: 'r6', etiqueta: 'Copia para cargo', obligatorio: true, tipoDocumento: 'Correspondencia' },
    { id: 'r7', etiqueta: 'Anexos de respaldo', obligatorio: false, tipoDocumento: 'Anexo' },
  ],
  DEFAULT: [
    { id: 'r8', etiqueta: 'Formulario de solicitud', obligatorio: true, tipoDocumento: 'Formulario' },
    { id: 'r9', etiqueta: 'Documento de identidad', obligatorio: true, tipoDocumento: 'Identidad' },
    { id: 'r10', etiqueta: 'Respaldos técnicos/legales', obligatorio: false, tipoDocumento: 'Anexo' },
  ],
}

export const TIPOS_TRAMITE: { value: TipoTramiteSeicu; label: string; descripcion: string }[] = [
  {
    value: 'CERTIFICADO_CATASTRAL',
    label: 'Certificado / Constancia',
    descripcion: 'Emisión de certificado o constancia documental a partir del expediente.',
  },
  {
    value: 'NUEVO_REGISTRO',
    label: 'Nuevo expediente',
    descripcion: 'Apertura de expediente documental nuevo con requisitos de ingreso.',
  },
  {
    value: 'CORRESPONDENCIA_GENERAL',
    label: 'Correspondencia general',
    descripcion: 'Ingreso y respuesta de correspondencia ciudadana o institucional.',
  },
  {
    value: 'SOLICITUD_DATOS_TECNICOS',
    label: 'Solicitud de información',
    descripcion: 'Entrega de información documental / datos técnicos del expediente.',
  },
  {
    value: 'CAMBIO_TITULAR',
    label: 'Cambio de titularidad documental',
    descripcion: 'Actualización de titular o interesado en el expediente.',
  },
  {
    value: 'DIVISION_PARTICION',
    label: 'División de expediente',
    descripcion: 'Partición administrativa del expediente en sub-expedientes.',
  },
  {
    value: 'FUSION',
    label: 'Fusión de expedientes',
    descripcion: 'Unificación documental de dos o más expedientes relacionados.',
  },
  {
    value: 'ACTUALIZACION_MANTENIMIENTO',
    label: 'Actualización de expediente',
    descripcion: 'Mantenimiento y actualización de piezas del legajo documental.',
  },
]

export const TAREAS_FLUJO = [
  'RECEPCIÓN DE TRÁMITES',
  'REVISION DOCUMENTAL',
  'PROGRAMAR INSPECCIÓN',
  'INSPECCIÓN TÉCNICA',
  'REVISIÓN LEGAL',
  'APROBACIÓN / INFORME',
  'GENERAR DOCUMENTOS',
  'FINALIZACIÓN',
  'DEVOLUCIÓN',
] as const
