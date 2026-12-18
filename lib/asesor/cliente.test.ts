import { describe, expect, it, vi } from 'vitest';
import { blobDe, ErrorAsesor, llamar, MAX_BYTES, validarDocx } from './cliente';

const resp = (status: number, cuerpo: unknown) =>
  vi.fn().mockResolvedValue(new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json' } }));

describe('llamar', () => {
  it('200: envía el docx crudo con Bearer y devuelve el JSON', async () => {
    const f = resp(200, { estado_general: 'ok', secciones: [] });
    const archivo = new Blob([new Uint8Array([80, 75])]);
    const j = await llamar('/api/asesor_coherencia', 'tok', archivo, f);
    expect(j).toEqual({ estado_general: 'ok', secciones: [] });
    const [ruta, init] = f.mock.calls[0];
    expect(ruta).toBe('/api/asesor_coherencia');
    expect(init.method).toBe('POST');
    expect(init.headers.authorization).toBe('Bearer tok');
    expect(init.headers['content-type']).toContain('wordprocessingml');
    expect(init.body).toBe(archivo);
  });
  it('la matriz se envía como JSON', async () => {
    const f = resp(200, { ganadora: {} });
    await llamar('/api/asesor_matriz', 'tok', { criterios: [], alternativas: [] }, f);
    expect(f.mock.calls[0][1].headers['content-type']).toBe('application/json');
    expect(JSON.parse(f.mock.calls[0][1].body)).toEqual({ criterios: [], alternativas: [] });
  });
  it('401 lanza ErrorAsesor con el mensaje del servidor', async () => {
    await expect(llamar('/x', 't', new Blob(['a']), resp(401, { error: 'Falta la sesión.' })))
      .rejects.toMatchObject({ status: 401, message: 'Falta la sesión.' });
  });
  it('sin token no llama al servidor y falla como 401', async () => {
    const f = resp(400, { error: 'x' });
    await expect(llamar('/x', '', new Blob(['a']), f)).rejects.toMatchObject({ status: 401 });
    expect(f).not.toHaveBeenCalled();
  });
  it('413 sin JSON usa el mensaje por defecto', async () => {
    const f = vi.fn().mockResolvedValue(new Response('Request Entity Too Large', { status: 413 }));
    await expect(llamar('/x', 't', new Blob(['a']), f)).rejects.toMatchObject({ status: 413, message: 'El archivo supera el máximo de 4 MB.' });
  });
  it('500 y 422 propagan el error JSON', async () => {
    await expect(llamar('/x', 't', new Blob(['a']), resp(500, { error: 'Ocurrió un error.' }))).rejects.toMatchObject({ status: 500, message: 'Ocurrió un error.' });
    await expect(llamar('/x', 't', { criterios: [], alternativas: [] }, resp(422, { error: 'Los pesos suman 90.' }))).rejects.toBeInstanceOf(ErrorAsesor);
  });
  it('fallo de red: status 0', async () => {
    await expect(llamar('/x', 't', new Blob(['a']), vi.fn().mockRejectedValue(new TypeError('net')))).rejects.toMatchObject({ status: 0 });
  });
});

describe('validarDocx', () => {
  it('rechaza extensión, tamaño y vacío', () => {
    expect(validarDocx({ name: 'a.pdf', size: 10 })).toMatch(/no es un documento/);
    expect(validarDocx({ name: 'a.docx', size: MAX_BYTES + 1 })).toMatch(/4 MB/);
    expect(validarDocx({ name: 'a.docx', size: 0 })).toMatch(/vacío/);
    expect(validarDocx({ name: 'A.DOCX', size: MAX_BYTES })).toBeNull();
  });
});

describe('blobDe', () => {
  it('decodifica base64 con su tipo', async () => {
    const b = blobDe({ nombre: 'x.txt', mime: 'text/plain', base64: btoa('hola') });
    expect(b.type).toBe('text/plain');
    expect(await b.text()).toBe('hola');
  });
});
