import practicantes from '../../data/practicantes.json';

// Orden del procedimiento; la clave coincide con la de cada documento en data/practicantes.json.
export const DOCUMENTOS = [
  { clave: 'carta', n: '01', corto: 'Vinculación', titulo: 'Registro y aceptación', texto: 'La empresa se inscribe en el SGA UNEMI y el Gerente General, su representante legal, acepta electrónicamente a cada estudiante. Con esa aceptación, el Vicerrectorado de Vinculación emite la carta de vinculación.', rol: 'Responsables', quien: 'Acepta: Gerente General · Emite: UNEMI', evidencia: 'Carta de vinculación, primera página' },
  { clave: 'cronograma', n: '02', corto: 'Cronograma', titulo: 'Cronograma de actividades', texto: 'Las actividades y sus horas se planifican en un cronograma autorizado por el tutor profesional de la empresa y cargado en el SGA UNEMI. La práctica se ejecuta conforme a esa planificación.', rol: 'Autoriza', quien: 'Tutor profesional', evidencia: 'Cronograma planificado al 100 %, en estado «Aprobado»' },
  { clave: 'informe', n: '03', corto: 'Informe final', titulo: 'Informe final', texto: 'Cumplido el 100 % del cronograma, se emite el informe final de prácticas preprofesionales, con la evaluación del tutor profesional.', rol: 'Firman', quien: 'Estudiante y tutor profesional', evidencia: 'Informe final, primera página' },
  { clave: 'certificado', n: '04', corto: 'Certificado', titulo: 'Certificado de culminación', texto: 'Entregada y aprobada toda la documentación, el Gerente General, máxima autoridad de la empresa, otorga el certificado de culminación de prácticas preprofesionales.', rol: 'Firma', quien: 'Gerente General', evidencia: 'Certificado de culminación firmado electrónicamente' },
] as const;

export type Clave = (typeof DOCUMENTOS)[number]['clave'];
export type Alumno = { id: string; nombre: string; carrera: string | null; itinerario: string | null; horas: number; area: string | null; aprobacion: string | null; cronograma100: boolean; documentos: Partial<Record<Clave, string>> };
export const ALUMNOS = practicantes as Alumno[];
export const miniatura = (a: Alumno, c: Clave) => `/practicas/mini/${a.id}-${c}.webp`;
