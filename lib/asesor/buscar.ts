// Búsqueda en las reglas literales de la normativa de titulación (exportadas del plugin con scripts/asesor-exportar.py).
// shortcut: puntaje por términos compartidos (sin vectores); si la precisión no alcanza, servir el índice BM25+LSA del plugin.
export type Regla = { id: string; fuente: string; pagina: string; cita: string; tipo: string; fase: number; bloqueante: boolean };

const VACIAS = new Set('de la el en y a los las del que se un una por con para es al lo su sus o como mas debe deben cual cuantas cuantos tiene'.split(' '));

export const normalizar = (s: string) =>
  ` ${s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ]+/g, ' ').trim()} `;

const terminos = (s: string) => normalizar(s).split(' ').filter((t) => t.length > 2 && !VACIAS.has(t));

export function buscar(reglas: Regla[], consulta: string, limite = 8): Regla[] {
  const q = [...new Set(terminos(consulta))];
  if (!q.length) return [];
  return reglas
    .map((r) => {
      const texto = normalizar(`${r.cita} ${r.fuente}`);
      // prefijo de 5 letras: «página» encuentra «páginas»
      const aciertos = q.filter((t) => texto.includes(` ${t.slice(0, 5)}`)).length;
      return { r, p: aciertos / q.length + (r.bloqueante ? 0.05 : 0) };
    })
    .filter((x) => x.p >= 0.5)
    .sort((a, b) => b.p - a.p)
    .slice(0, limite)
    .map((x) => x.r);
}
