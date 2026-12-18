import { describe, expect, it } from 'vitest';
import reglas from '../../data/asesor/reglas.json';
import { buscar, normalizar, type Regla } from './buscar';

const R = (id: string, cita: string, bloqueante = false): Regla => ({ id, fuente: 'DTT · Formato', pagina: '3', cita, tipo: 'formato', fase: 0, bloqueante });

describe('buscar', () => {
  it('normaliza tildes y signos', () => {
    expect(normalizar('¿Cuántas Páginas?')).toBe(' cuantas paginas ');
  });
  it('encuentra por prefijo y ordena por aciertos', () => {
    const rs = [R('a', 'El resumen tiene 250 palabras'), R('b', 'El planteamiento ocupa una página como mínimo'), R('c', 'Otra cosa')];
    expect(buscar(rs, '¿Cuántas páginas tiene el planteamiento?').map((r) => r.id)).toEqual(['b']);
  });
  it('consulta sin términos útiles no devuelve nada', () => {
    expect(buscar([R('a', 'texto')], 'de la el')).toEqual([]);
  });
  it('funciona con las reglas exportadas del plugin', () => {
    const res = buscar(reglas as Regla[], 'similitud porcentaje');
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((r) => r.fuente && r.pagina && r.cita)).toBe(true);
  });
});
