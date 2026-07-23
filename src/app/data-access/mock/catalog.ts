/** Catálogo demo compartido (portado del prototipo React SISGETRA) */

export interface CatalogFuncionario {
  id: string
  ci: string
  nombre: string
  rol: string
  cargo: string
}

export const DESTINOS_TAREA = [
  'REVISION DOCUMENTAL',
  'PROGRAMAR INSPECCIÓN',
  'INSPECCIÓN TÉCNICA',
  'REVISIÓN LEGAL',
  'APROBACIÓN / INFORME',
  'GENERAR DOCUMENTOS',
  'FINALIZACIÓN',
  'DEVOLUCIÓN',
  'ARCHIVOS',
]

export const DESTINOS_CIERRE = [
  'ARCHIVOS',
  'VENTANILLA ÚNICA',
  'CONTROL URBANO',
  'TRIBUNAL DEPARTAMENTAL',
]

export const FUNCIONARIOS_DEMO: CatalogFuncionario[] = [
  { id: 'u1', ci: '4521890', nombre: 'Pedro Alfonzo Condori Fernandez', rol: 'recepcionista', cargo: 'Recepcionista' },
  { id: 'u2', ci: '3892145', nombre: 'Franco Ariel Córdova Nogales', rol: 'tecnico', cargo: 'Técnico' },
  { id: 'u3', ci: '5123678', nombre: 'Edgar Sánchez Potosí', rol: 'inspector', cargo: 'Inspector' },
  { id: 'u4', ci: '4987654', nombre: 'Peter Pablo Velásquez Ramos', rol: 'jefe', cargo: 'Jefe de Unidad' },
  { id: 'u5', ci: '0000001', nombre: 'Admin Sistema', rol: 'admin', cargo: 'Administrador' },
  { id: 'u6', ci: '5678901', nombre: 'Ivana Lorena Condy Aguilar', rol: 'secretario', cargo: 'Secretaria' },
  { id: 'u7', ci: '4235671', nombre: 'Jorge Gustavo Vargas Arancibia', rol: 'codificador', cargo: 'Codificador' },
]

export interface InmuebleDemo {
  codCatastral: string
  zona: string
  manzana: string
  predio: string
  subpredio: string
  direccion: string
  superficie: number
  propietarioNombre: string
  propietarioCI: string
  valorCatastral: number
  zonaHomogenea: string
}

export const INMUEBLES_DEMO: InmuebleDemo[] = [
  {
    codCatastral: '004-0140-005-01',
    zona: '004',
    manzana: '0140',
    predio: '005',
    subpredio: '01',
    direccion: 'Av. Las Banderas N° 234',
    superficie: 350.5,
    propietarioNombre: 'MURUCHI CRUZ ELSA ELIZABET',
    propietarioCI: '4521890',
    valorCatastral: 285000,
    zonaHomogenea: 'ZH-4A',
  },
  {
    codCatastral: '004-0089-012-00',
    zona: '004',
    manzana: '0089',
    predio: '012',
    subpredio: '00',
    direccion: 'Calle Junín N° 567',
    superficie: 280,
    propietarioNombre: 'HUALLPA CONDORI ANTONIO',
    propietarioCI: '3892145',
    valorCatastral: 198000,
    zonaHomogenea: 'ZH-4B',
  },
  {
    codCatastral: '003-0201-003-02',
    zona: '003',
    manzana: '0201',
    predio: '003',
    subpredio: '02',
    direccion: 'Zona San Pedro Mz. 12',
    superficie: 420,
    propietarioNombre: 'ARCIBIA VILLEA BRAULIO',
    propietarioCI: '5123678',
    valorCatastral: 342000,
    zonaHomogenea: 'ZH-3A',
  },
  {
    codCatastral: '005-0034-007-01',
    zona: '005',
    manzana: '0034',
    predio: '007',
    subpredio: '01',
    direccion: 'Av. Circunvalación N° 890',
    superficie: 195.5,
    propietarioNombre: 'COLQUE LIMACHI JAEL CARINA',
    propietarioCI: '4235671',
    valorCatastral: 156000,
    zonaHomogenea: 'ZH-5A',
  },
  {
    codCatastral: '002-0156-002-00',
    zona: '002',
    manzana: '0156',
    predio: '002',
    subpredio: '00',
    direccion: 'Zona Central Mz. 45',
    superficie: 310,
    propietarioNombre: 'MAMANI PUITA VDA. DE TORREZ MÁXIMA',
    propietarioCI: '5678901',
    valorCatastral: 248000,
    zonaHomogenea: 'ZH-2B',
  },
]

export interface ProyectoDemo {
  id: string
  nombre: string
  meta: string
  avance: number
  responsable: string
}

export const PROYECTOS_DEMO: ProyectoDemo[] = [
  {
    id: 'pr1',
    nombre: 'Modernización catastro digital',
    meta: 'Digitalizar 100% trámites',
    avance: 65,
    responsable: 'Director Catastro',
  },
  {
    id: 'pr2',
    nombre: 'Actualización cartografía urbana',
    meta: 'Actualizar 500 predios zona central',
    avance: 40,
    responsable: 'Jefe Catastro Urbano',
  },
]
