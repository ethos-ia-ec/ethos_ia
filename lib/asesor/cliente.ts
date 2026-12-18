// Llamadas a las herramientas del asesor (api/asesor_*.py). Contrato de asesor_py/http_base.py:
// POST con Bearer, cuerpo .docx crudo (o JSON en la matriz), máximo 4 MB, respuesta JSON; errores como {"error": "..."}.
export const MAX_BYTES = 4 * 1024 * 1024;
const MIME_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export type Adjunto = { nombre: string; mime: string; base64: string };
export type Hallazgo = { tipo: string; severidad: 'error' | 'advertencia'; fragmento: string; sugerencia: string; ubicacion: string };
export type ResultadoApa = { aprobado: boolean; resumen: Record<string, number>; hallazgos: Hallazgo[]; informe: Adjunto };
export type ResultadoLiviana = { bytes_antes: number; bytes_despues: number; reduccion_pct: number; imagenes_quitadas: number; archivo: Adjunto };
export type Seccion = { seccion: string; estado: 'ok' | 'advertencia' | 'falla'; detalles: string[] };
export type ResultadoCoherencia = { estado_general: Seccion['estado']; secciones: Seccion[] };
export type Fila = { id: string; nombre: string; puntaje: number };
export type ResultadoMatriz = { ganadora: Fila; top3: Fila[]; ranking: Fila[]; estable: boolean; excel: Adjunto; adr: Adjunto };
export type DatosMatriz = {
  decision?: string;
  criterios: { id: string; nombre: string; peso: number }[];
  alternativas: { id: string; nombre: string; puntajes: Record<string, { valor: number; fuente: string }> }[];
};

export class ErrorAsesor extends Error {
  constructor(public status: number, mensaje: string) { super(mensaje); }
}

// Validación en el cliente antes de enviar; el servidor vuelve a validar.
export function validarDocx(f: { name: string; size: number }): string | null {
  if (!/\.docx$/i.test(f.name)) return `«${f.name}» no es un documento de Word (.docx).`;
  if (f.size > MAX_BYTES) return `El documento pesa ${(f.size / 1048576).toFixed(1).replace('.', ',')} MB y el límite es de 4 MB. Genere primero la versión liviana o comprima las imágenes.`;
  if (f.size === 0) return 'El archivo está vacío.';
  return null;
}

export async function llamar<T>(ruta: string, token: string, cuerpo: Blob | DatosMatriz, f: typeof fetch = fetch): Promise<T> {
  // Sin token el servidor responde 400 (no 401): se corta antes para que la pantalla redirija al ingreso.
  if (!token) throw new ErrorAsesor(401, 'Su sesión terminó. Inicie sesión de nuevo.');
  const esArchivo = typeof Blob !== 'undefined' && cuerpo instanceof Blob;
  let r: Response;
  try {
    r = await f(ruta, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': esArchivo ? MIME_DOCX : 'application/json' },
      body: esArchivo ? cuerpo : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorAsesor(0, 'No hay conexión con el servidor. Revise su red e inténtelo de nuevo.');
  }
  const j = await r.json().catch(() => null);
  if (r.ok && j) return j as T;
  const porDefecto: Record<number, string> = {
    401: 'Su sesión terminó. Inicie sesión de nuevo.',
    413: 'El archivo supera el máximo de 4 MB.',
  };
  throw new ErrorAsesor(r.status, (j && typeof j.error === 'string' && j.error) || porDefecto[r.status] || 'Ocurrió un error al procesar el documento.');
}

export function blobDe(a: Adjunto): Blob {
  const bin = atob(a.base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: a.mime });
}

export function descargar(a: Adjunto) {
  const url = URL.createObjectURL(blobDe(a));
  const enlace = Object.assign(document.createElement('a'), { href: url, download: a.nombre });
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const formatoBytes = (n: number) =>
  n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
