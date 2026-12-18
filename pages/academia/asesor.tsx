import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import Header from '../../components/home/Header';
import Seo from '../../components/Seo';
import fases from '../../data/asesor/fases.json';
import type { Regla } from '../../lib/asesor/buscar';
import { sb } from '../../lib/sesion';

// Asesor en línea de titulación: solo para usuarios registrados. El avance y la clave de Anthropic de cada
// estudiante se guardan en su navegador; la clave nunca pasa por los servidores de Ethos IA.
const K_AVANCE = 'ethos-asesor-avance';
const K_CLAVE = 'ethos-asesor-clave';
const MODELO = 'claude-sonnet-5-5';

type Avance = Record<string, boolean>;

export default function Asesor() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<User | null | undefined>(undefined);
  const [avance, setAvance] = useState<Avance>({});
  const [clave, setClave] = useState('');
  const [claveGuardada, setClaveGuardada] = useState(false);
  const [pregunta, setPregunta] = useState('');
  const [reglas, setReglas] = useState<Regla[] | null>(null);
  const [respuesta, setRespuesta] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    sb().auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUsuario(u);
      if (!u) router.replace(`/ingresar?destino=${encodeURIComponent('/academia/asesor')}`);
    });
    try {
      setAvance(JSON.parse(localStorage.getItem(K_AVANCE) ?? '{}'));
      setClaveGuardada(Boolean(localStorage.getItem(K_CLAVE)));
    } catch { /* almacenamiento bloqueado: el panel funciona sin recordar el avance */ }
  }, [router]);

  function marcar(id: string) {
    const nuevo = { ...avance, [id]: !avance[id] };
    setAvance(nuevo);
    localStorage.setItem(K_AVANCE, JSON.stringify(nuevo));
  }

  function guardarClave(e: React.FormEvent) {
    e.preventDefault();
    const c = clave.trim();
    if (!/^sk-ant-[\w-]{20,}$/.test(c)) { setAviso('La clave debe empezar con «sk-ant-». Cópiela completa desde la consola de Anthropic.'); return; }
    localStorage.setItem(K_CLAVE, c);
    setClave(''); setClaveGuardada(true); setAviso('Clave guardada en este navegador.');
  }

  function borrarClave() {
    localStorage.removeItem(K_CLAVE); setClaveGuardada(false); setAviso('Clave eliminada de este navegador.');
  }

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    if (pregunta.trim().length < 4) { setAviso('Escriba su pregunta sobre la normativa.'); return; }
    setOcupado(true); setAviso(''); setRespuesta(''); setReglas(null);
    try {
      const { data } = await sb().auth.getSession();
      const r = await fetch(`/api/asesor/normativa?q=${encodeURIComponent(pregunta)}`, {
        headers: { authorization: `Bearer ${data.session?.access_token ?? ''}` },
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? 'No se pudo consultar la normativa.');
      setReglas(j.resultados);
      const k = localStorage.getItem(K_CLAVE);
      if (k && j.resultados.length) setRespuesta(await redactar(k, pregunta, j.resultados));
    } catch (err) {
      setAviso(err instanceof Error ? err.message : 'No se pudo completar la consulta.');
    } finally {
      setOcupado(false);
    }
  }

  if (!usuario) return <div className="app" aria-busy="true" />;
  const total = fases.reduce((s, f) => s + f.entregables.length, 0);
  const hechos = Object.values(avance).filter(Boolean).length;

  return (
    <div className="app" id="contenido-principal">
      <Seo titulo="Asesor de titulación | Ethos IA Academia" descripcion="Asesor en línea para proyectos de titulación: normativa con cita, fases y entregables." ruta="/academia/asesor" />
      <Header />
      <header className="hero">
        <span className="eyebrow">ETHOS IA ACADEMIA · ASESOR DE TITULACIÓN</span>
        <h1>Su proyecto de titulación, fase por fase y con la normativa a la mano</h1>
        <p>Consulte qué exige la normativa con su fuente y página, y lleve el control de los entregables de las fases 0 a 6.</p>
      </header>

      <main className="cuerpo">
        {aviso && <p className="aviso" role="status">{aviso}</p>}

        <section aria-labelledby="t-normativa">
          <h2 id="t-normativa">Pregunte a la normativa</h2>
          <p className="resumen">Busca en las reglas literales del reglamento, el formato, el protocolo de IA y las rúbricas de titulación. Con su clave de Anthropic, además recibe una respuesta redactada solo a partir de esas reglas.</p>
          <form onSubmit={consultar} className="fila">
            <label className="sr-only" htmlFor="pregunta">Pregunta</label>
            <input id="pregunta" value={pregunta} onChange={(e) => { setPregunta(e.target.value); setAviso(''); }} placeholder="¿Cuál es el porcentaje máximo de similitud?" maxLength={300} />
            <button className="btn primario" disabled={ocupado}>{ocupado ? 'Consultando…' : 'Consultar'}</button>
          </form>
          {respuesta && <div className="card respuesta"><h3>Respuesta</h3><p>{respuesta}</p></div>}
          {reglas && (reglas.length ? (
            <ul className="reglas">
              {reglas.map((r) => (
                <li key={r.id} className="card">
                  <p>«{r.cita}»</p>
                  <span>{r.fuente}, p. {r.pagina}{r.bloqueante ? ' · bloqueante' : ''}</span>
                </li>
              ))}
            </ul>
          ) : <p className="resumen">No hay una regla que responda esa pregunta. Pruebe con otras palabras.</p>)}
        </section>

        <section aria-labelledby="t-fases">
          <h2 id="t-fases">Mi proyecto: fases y entregables</h2>
          <p className="resumen">{hechos} de {total} entregables marcados. Lo que solo pueden hacer los estudiantes aparece aparte en cada fase.</p>
          <div className="rejilla">
            {fases.map((f) => (
              <article key={f.n} className="card">
                <h3>Fase {f.n} · {f.nombre}</h3>
                <ul className="lista">
                  {f.entregables.map((e) => {
                    const id = `${f.n}:${e}`;
                    return <li key={id}><label><input type="checkbox" checked={Boolean(avance[id])} onChange={() => marcar(id)} /> {e}</label></li>;
                  })}
                </ul>
                {f.humanos.length > 0 && <p className="humanos"><strong>A cargo de los estudiantes:</strong> {f.humanos.join('; ')}.</p>}
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="t-clave">
          <h2 id="t-clave">Mi clave de Anthropic</h2>
          <p className="resumen">
            Las respuestas redactadas usan su propia clave, así el consumo queda en su cuenta. La clave se guarda solo en este
            navegador y se envía directamente a Anthropic. Para obtenerla: cree una cuenta en console.anthropic.com, cargue saldo,
            fije un límite de gasto en Billing y cree la clave en API keys.
          </p>
          {claveGuardada ? (
            <p className="fila"><span>Clave conectada en este navegador.</span> <button className="btn" onClick={borrarClave}>Eliminar clave</button></p>
          ) : (
            <form onSubmit={guardarClave} className="fila">
              <label className="sr-only" htmlFor="clave">Clave de API de Anthropic</label>
              <input id="clave" type="password" autoComplete="off" value={clave} onChange={(e) => { setClave(e.target.value); setAviso(''); }} placeholder="sk-ant-…" />
              <button className="btn primario">Guardar clave</button>
            </form>
          )}
        </section>

        <section aria-labelledby="t-reglas">
          <h2 id="t-reglas">Reglas del asesor</h2>
          <p className="resumen">
            La IA no es autora: todo borrador sale de fuentes verificadas y la autoría y la responsabilidad son de los estudiantes,
            que declaran el uso de IA en el anexo del protocolo. Para el proyecto completo con agentes, use el kit de <Link href="/academia">Ethos IA Academia</Link>.
          </p>
        </section>
      </main>

      <style jsx>{`
        .app { min-height: 100vh; background: var(--c-fondo); color: var(--c-texto); font-family: var(--font-brand), -apple-system, sans-serif; }
        .hero { background: var(--c-azul); color: var(--c-claro); padding: 128px 48px 72px; }
        .eyebrow { font-size: 12px; letter-spacing: 0.18em; color: var(--c-cian); }
        h1 { font-size: clamp(1.8rem, 3.4vw, 2.6rem); line-height: 1.2; margin: 14px 0 0; max-width: 24ch; text-wrap: balance; }
        .hero p { color: var(--c-claro-2); line-height: 1.7; max-width: 62ch; margin: 18px 0 0; }
        .cuerpo { max-width: 960px; margin: 0 auto; padding: 8px 24px 72px; }
        section { margin-top: 40px; }
        h2 { font-size: 1.4rem; margin: 0 0 8px; }
        .resumen { color: var(--c-texto-2); line-height: 1.7; margin: 0 0 18px; max-width: 70ch; }
        .resumen :global(a) { color: var(--c-teal); font-weight: 700; }
        .fila { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
        input:not([type]), input[type='password'] { flex: 1; min-width: 240px; padding: 12px 14px; border-radius: 10px; border: 1px solid var(--c-borde); background: var(--c-tarjeta); color: var(--c-texto); font: inherit; }
        .btn { padding: 12px 20px; border-radius: 999px; border: 1px solid var(--c-borde); background: transparent; color: var(--c-texto); font-size: 14px; font-weight: 600; cursor: pointer; }
        .btn.primario { background: var(--c-cian); color: var(--c-azul); border-color: var(--c-cian); }
        .btn:focus-visible, input:focus-visible { outline: 2px solid var(--c-cian); outline-offset: 2px; }
        .aviso { background: var(--c-tarjeta); border: 1px solid var(--c-borde); border-radius: 10px; padding: 10px 14px; }
        .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
        .card { background: var(--c-tarjeta); border: 1px solid var(--c-borde); border-radius: 14px; padding: 18px 22px; }
        .card h3 { font-size: 16px; margin: 0 0 10px; }
        .lista { list-style: none; padding: 0; margin: 0; font-size: 14px; line-height: 1.9; }
        .humanos { font-size: 13px; color: var(--c-texto-2); margin: 12px 0 0; line-height: 1.6; }
        .reglas { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 10px; }
        .reglas p { margin: 0 0 6px; line-height: 1.6; }
        .reglas span { font-size: 12px; color: var(--c-teal); }
        .respuesta { margin-top: 16px; }
        .respuesta p { margin: 0; line-height: 1.7; white-space: pre-wrap; }
        .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
        @media (max-width: 600px) { .hero { padding: 104px 16px 56px; } .cuerpo { padding: 8px 16px 56px; } }
      `}</style>
    </div>
  );
}

// Llamada directa del navegador a Anthropic con la clave del estudiante; responde solo con las reglas recuperadas.
async function redactar(clave: string, pregunta: string, reglas: Regla[]): Promise<string> {
  const contexto = reglas.map((r, i) => `[${i + 1}] «${r.cita}» (${r.fuente}, p. ${r.pagina})`).join('\n');
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': clave,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODELO,
      max_tokens: 600,
      system: 'Eres el asesor de titulación de Ethos IA Academia. Responde en español formal y breve usando SOLO las reglas dadas, citando cada una como (fuente, p. N). Si las reglas no responden la pregunta, dilo y no completes con conocimiento propio.',
      messages: [{ role: 'user', content: `Reglas:\n${contexto}\n\nPregunta: ${pregunta}` }],
    }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(r.status === 401 ? 'Anthropic rechazó su clave. Revísela en «Mi clave de Anthropic».' : 'Anthropic no pudo responder; las reglas encontradas siguen abajo.');
  return (j.content ?? []).map((b: { text?: string }) => b.text ?? '').join('').trim();
}
