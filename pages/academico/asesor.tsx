import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import Header from '../../components/home/Header';
import Seo from '../../components/Seo';
import PieAcademico from '../../components/academico/PieAcademico';
import GloboConocimiento from '../../components/academico/GloboConocimiento';
import fases from '../../data/asesor/fases.json';
import type { Regla } from '../../lib/asesor/buscar';
import {
  descargar, ErrorAsesor, formatoBytes, llamar, validarDocx,
  type DatosMatriz, type ResultadoApa, type ResultadoCoherencia, type ResultadoLiviana, type ResultadoMatriz,
} from '../../lib/asesor/cliente';
import { sb } from '../../lib/sesion';

// Asesor en línea de titulación: solo para usuarios registrados. El avance y la clave de Anthropic de cada
// estudiante se guardan en su navegador; la clave nunca pasa por los servidores de Ethos IA.
const K_AVANCE = 'ethos-asesor-avance';
const K_CLAVE = 'ethos-asesor-clave';
const MODELO = 'claude-sonnet-5-5';
const DESTINO = `/ingresar?destino=${encodeURIComponent('/academico/asesor')}`;

type Avance = Record<string, boolean>;
type Estado<T> = { ver: 'vacio' | 'procesando' | 'resultado' | 'error'; archivo?: string; datos?: T; error?: string };

// Imágenes CC0 ya presentes en public/academico/libres (créditos en CREDITOS.md).
const HERRAMIENTAS = [
  { id: 'apa', pestana: 'Revisar APA 7', desc: 'Citas y referencias con sugerencia de corrección', img: '/academico/libres/titulacion.webp' },
  { id: 'liv', pestana: 'Versión liviana', desc: 'Copia sin imágenes para el control de similitud', img: '/academico/libres/kit-lectura.webp' },
  { id: 'coh', pestana: 'Coherencia del avance', desc: 'Secciones, resumen, citas y numeración', img: '/academico/libres/posgrado.webp' },
  { id: 'mat', pestana: 'Matriz de alternativas', desc: 'Criterios ponderados, Excel y ADR', img: '/academico/libres/economia.webp' },
] as const;
type IdHerramienta = (typeof HERRAMIENTAS)[number]['id'];

async function token() {
  const { data } = await sb().auth.getSession();
  return data.session?.access_token ?? '';
}

const etiquetaTipo = (t: string) => (t.charAt(0).toUpperCase() + t.slice(1)).replace(/_/g, ' ');
const SEMAFORO = { ok: ['v', 'Conforme'], advertencia: ['a', 'Revisar'], falla: ['r', 'Atención'] } as const;

export default function Asesor() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<User | null | undefined>(undefined);
  const [activa, setActiva] = useState<IdHerramienta>('apa');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    sb().auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUsuario(u);
      if (!u) router.replace(DESTINO);
    });
  }, [router]);

  // Envuelve cada llamada: un 401 devuelve a la pantalla de ingreso.
  async function ejecutar<T>(fn: (tk: string) => Promise<T>): Promise<T> {
    try {
      return await fn(await token());
    } catch (e) {
      if (e instanceof ErrorAsesor && e.status === 401) router.replace(DESTINO);
      throw e;
    }
  }

  function teclaPestana(e: KeyboardEvent, i: number) {
    const n = HERRAMIENTAS.length;
    const destino = ({ ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 } as Record<string, number>)[e.key];
    if (destino === undefined) return;
    e.preventDefault();
    setActiva(HERRAMIENTAS[destino].id);
    tabs.current[destino]?.focus();
  }

  if (!usuario) return <div className="app" aria-busy="true" />;

  return (
    <div className="app">
      <Seo titulo="Asesor de titulación — Ethos Académico | Ethos IA" descripcion="Asesor en línea para proyectos de titulación: revisión APA 7, versión liviana, coherencia del avance, matriz de alternativas y normativa con cita." ruta="/academico/asesor" />
      <Header />

      <section className="hero" aria-labelledby="titulo-asesor">
        <div className="hero-in">
          <div className="texto">
            <nav aria-label="Ruta de navegación">
              <ol className="migas">
                <li><Link href="/">Inicio</Link></li>
                <li><Link href="/academico">Ethos Académico</Link></li>
                <li><span aria-current="page">Asesor de titulación</span></li>
              </ol>
            </nav>
            <span className="eyebrow"><i />PANEL PARA USUARIOS REGISTRADOS</span>
            <h1 id="titulo-asesor">Asesor de <span>titulación</span></h1>
            <p className="sub">Revise normas APA 7, prepare versiones para el control de similitud, evalúe la coherencia de cada avance y documente sus decisiones técnicas con respaldo académico.</p>
            <div className="acciones">
              <a className="btn primario" href="#herramientas">Elegir una herramienta</a>
              <a className="btn" href="#normativa">Pregunte a la normativa</a>
              <a className="btn" href="#proyecto">Mi proyecto</a>
            </div>
          </div>
        </div>
        <div className="globo" aria-hidden="true"><GloboConocimiento /></div>
      </section>

      <main id="contenido-principal" className="cuerpo">
        <div className="ancho">
          <div className="vitrina" id="herramientas">
            <div className="pestanas" role="tablist" aria-label="Herramientas de revisión">
              {HERRAMIENTAS.map((h, i) => (
                <button
                  key={h.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`t-${h.id}`}
                  aria-controls={`p-${h.id}`} aria-selected={activa === h.id} tabIndex={activa === h.id ? 0 : -1}
                  className="carta" onClick={() => setActiva(h.id)} onKeyDown={(e) => teclaPestana(e, i)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={h.img} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" />
                  <span className="carta-txt"><strong>{h.pestana}</strong><small>{h.desc}</small></span>
                </button>
              ))}
            </div>
          </div>

          <PanelDocx<ResultadoApa>
            id="apa" activa={activa} titulo="Revisar APA 7" ruta="/api/asesor_apa" ejecutar={ejecutar} rango
            sub="Suba su documento de Word y obtenga los hallazgos de citas y referencias con una sugerencia de corrección."
            procesando="Revisando citas y referencias"
            resultado={(r) => (
              <>
                <div className={`alerta ${r.aprobado ? 'ok' : 'aviso'}`}>
                  <strong>{r.hallazgos.length} hallazgos:</strong> {r.resumen.errores} errores y {r.resumen.advertencias} advertencias
                  {' '}· {r.resumen.referencias} referencias y {r.resumen.citas} citas analizadas.
                </div>
                {r.hallazgos.length > 0 && (
                  <ul className="hallazgos">
                    {r.hallazgos.map((h, i) => (
                      <li key={i}>
                        <div className="cab-h">
                          <span className={`etiq ${h.severidad === 'error' ? 'alta' : 'media'}`}>{h.severidad === 'error' ? 'Error' : 'Advertencia'}</span>
                          <strong>{etiquetaTipo(h.tipo)}</strong> <small>{h.ubicacion}</small>
                        </div>
                        <div className="frag">{h.fragmento}</div>
                        <div className="sug">{h.sugerencia}</div>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="acciones"><button className="btn btn-pri" type="button" onClick={() => descargar(r.informe)}>Descargar informe (.txt)</button></div>
              </>
            )}
          />

          <PanelDocx<ResultadoLiviana>
            id="liv" activa={activa} titulo="Versión liviana para similitud" ruta="/api/asesor_liviana" ejecutar={ejecutar}
            sub="Genera una copia sin imágenes ni objetos incrustados y conserva el texto íntegro para el control de similitud."
            procesando="Retirando imágenes y objetos incrustados"
            resultado={(r) => (
              <>
                <div className="alerta ok"><strong>Versión liviana lista.</strong> Se retiraron {r.imagenes_quitadas} imágenes u objetos.</div>
                <dl className="cifras">
                  <div><dt>Antes</dt><dd>{formatoBytes(r.bytes_antes)}</dd></div>
                  <div><dt>Después</dt><dd>{formatoBytes(r.bytes_despues)}</dd></div>
                  <div><dt>Reducción</dt><dd>{String(r.reduccion_pct).replace('.', ',')} %</dd></div>
                </dl>
                <div className="acciones"><button className="btn btn-pri" type="button" onClick={() => descargar(r.archivo)}>Descargar .docx liviano</button></div>
              </>
            )}
          />

          <PanelDocx<ResultadoCoherencia>
            id="coh" activa={activa} titulo="Revisar coherencia del avance" ruta="/api/asesor_coherencia" ejecutar={ejecutar}
            sub="Revisa las secciones básicas, el resumen, la relación entre citas y referencias, y la numeración de títulos."
            procesando="Leyendo las secciones del avance"
            resultado={(r) => (
              <>
                <div className={`alerta ${r.estado_general === 'ok' ? 'ok' : r.estado_general === 'falla' ? 'error' : 'aviso'}`}>
                  <strong>Estado general: {SEMAFORO[r.estado_general][1]}.</strong>
                </div>
                <ul className="semaforo">
                  {r.secciones.map((s) => (
                    <li key={s.seccion}>
                      <span className={`luz ${SEMAFORO[s.estado][0]}`} aria-hidden="true" />
                      <strong>{s.seccion} · {SEMAFORO[s.estado][1]}</strong>
                      <p>{s.detalles.join(' ')}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          />

          <PanelMatriz activa={activa} ejecutar={ejecutar} />

          <Normativa />

          <div className="rejilla-2 seccion">
            <MiProyecto />
            <MiClave />
          </div>

          <aside className="tarjeta autoria" aria-labelledby="h-aut">
            <h2 id="h-aut">Nota de autoría</h2>
            <p>Estas herramientas apoyan la revisión; la autoría y la responsabilidad del trabajo corresponden exclusivamente a sus autores. La inteligencia artificial no es autora: su uso como apoyo se declara en el anexo correspondiente del documento. Para el proyecto completo, consulte <Link href="/academia">Ethos IA Academia</Link>.</p>
          </aside>
        </div>
      </main>

      <PieAcademico />

      <style jsx>{`
        .app { min-height: 100vh; background: var(--c-fondo); color: var(--c-texto); font-family: var(--font-brand), -apple-system, sans-serif; overflow-x: clip; }
        .ancho { position: relative; width: 100%; max-width: var(--ancho-max); margin: 0 auto; min-width: 0; }

        /* Hero con el mismo lenguaje visual que /academico: degradado profundo y globo de conocimiento. */
        .hero { box-sizing: border-box; position: relative; isolation: isolate; min-height: 88svh; display: flex; flex-direction: column; overflow: hidden; background: radial-gradient(70% 50% at 70% 60%, rgba(4, 235, 255, 0.1), transparent 70%), linear-gradient(160deg, var(--c-azul-profundo), var(--c-azul) 50%, #0a2236); color: var(--c-claro); padding: 84px 16px 56px; }
        .hero-in { position: relative; z-index: 1; width: 100%; max-width: var(--ancho-max); margin: 0 auto; }
        .texto { max-width: 640px; }
        .migas { display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: var(--t-xs); color: var(--c-apagado); margin: 0 0 14px; padding: 0; list-style: none; }
        .migas li { display: inline-flex; align-items: center; gap: 8px; }
        .migas li + li::before { content: '/'; color: var(--c-apagado); }
        .migas :global(a) { color: var(--c-claro-2); text-decoration: none; display: inline-flex; align-items: center; min-height: 44px; }
        .migas :global(a:hover) { color: var(--c-cian); text-decoration: underline; }
        .migas [aria-current] { color: var(--c-cian); }
        .eyebrow { display: inline-flex; align-items: center; gap: 8px; font: 700 10.5px/1.3 var(--f-mono); letter-spacing: 0.16em; color: var(--c-cian); }
        .eyebrow i { flex: none; width: 20px; height: 2px; background: var(--c-cian); }
        h1 { font-size: clamp(2.3rem, 11vw, 3rem); line-height: 1.02; margin: 10px 0 0; letter-spacing: -0.02em; }
        h1 span { color: var(--c-cian); }
        .sub { color: var(--c-claro-2); font-size: 0.92rem; line-height: 1.55; margin: 10px 0 0; }
        .hero .acciones { display: flex; flex-direction: column; gap: 8px; margin-top: 16px; }
        .hero .btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 11px 18px; border-radius: var(--r-pill); border: 1px solid rgba(234, 242, 248, 0.3); color: var(--c-claro); text-decoration: none; font-weight: 700; font-size: var(--t-sm); }
        .hero .btn.primario { background: var(--c-cian); color: var(--c-azul); border-color: var(--c-cian); }
        .hero .btn:hover { border-color: var(--c-cian); }
        .hero .btn:focus-visible, .migas :global(a:focus-visible) { outline: 3px solid var(--c-cian); outline-offset: 2px; }
        .globo { position: relative; flex: 1 1 auto; min-height: 200px; margin: 4px -16px 0; }

        .cuerpo { padding: 0 16px 56px; }
        .vitrina { position: relative; z-index: 2; margin-top: -40px; perspective: 1400px; scroll-margin-top: 80px; }
        .pestanas { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(220px, 78%); gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; padding: 8px 2px 16px; scrollbar-width: thin; }
        .carta { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 180px; padding: 0; scroll-snap-align: start; overflow: hidden; border-radius: var(--r-xl); border: 1px solid var(--c-azul-3); background: var(--c-azul-2); color: var(--c-claro); font: inherit; text-align: left; cursor: pointer; box-shadow: 0 24px 50px -28px rgba(0, 0, 0, 0.7); transform-style: preserve-3d; transition: transform var(--d-media) var(--ease), border-color var(--d-media), box-shadow var(--d-media); }
        .carta img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scale(1.08); opacity: 0.75; transition: transform 1.2s var(--ease), opacity var(--d-media); }
        .carta::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(5, 17, 30, 0.05) 20%, rgba(10, 27, 43, 0.9) 75%, var(--c-azul-2)); }
        .carta-txt { position: relative; z-index: 1; display: grid; gap: 4px; padding: 18px; }
        .carta strong { font-size: var(--t-lg); }
        .carta small { color: var(--c-claro-2); font-size: var(--t-xs); line-height: 1.4; }
        .carta[aria-selected='true'] { border-color: rgba(4, 235, 255, 0.6); box-shadow: 0 30px 80px -30px rgba(4, 235, 255, 0.5); }
        .carta[aria-selected='true'] img { transform: scale(1); opacity: 1; }
        .carta[aria-selected='true'] strong { color: var(--c-cian); }
        .carta:focus-visible { outline: 3px solid var(--c-cian); outline-offset: 3px; }

        @media (hover: hover) {
          .carta:hover { transform: translateY(-6px) rotateX(4deg); border-color: rgba(4, 235, 255, 0.4); }
        }
        @media (min-width: 600px) {
          .hero { padding: 104px var(--gutter) 72px; }
          .eyebrow { font-size: 12px; letter-spacing: 0.2em; }
          .eyebrow i { width: 28px; }
          h1 { font-size: clamp(3rem, 8vw, 4.2rem); }
          .sub { font-size: var(--t-lg); line-height: 1.6; max-width: 60ch; }
          .hero .acciones { flex-direction: row; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
          .globo { min-height: 280px; margin: 8px calc(-1 * var(--gutter)) 0; }
          .cuerpo { padding: 0 24px 64px; }
          .pestanas { grid-auto-columns: minmax(240px, 46%); }
        }
        @media (min-width: 900px) {
          .hero { justify-content: center; padding-top: 110px; padding-bottom: 96px; }
          .texto { max-width: min(600px, 50%); }
          .globo { position: absolute; z-index: 0; top: 64px; bottom: 0; left: 42%; right: 0; margin: 0; min-height: 0; }
          .cuerpo { padding: 0 var(--gutter) 80px; }
          .pestanas { grid-auto-flow: row; grid-template-columns: repeat(4, minmax(0, 1fr)); overflow: visible; }
          .carta { min-height: 220px; }
          .carta[aria-selected='true'] { transform: translateY(-10px) translateZ(20px); }
        }
        @media (min-width: 1280px) { h1 { font-size: 5.2rem; } .carta { min-height: 250px; } }
        @media (prefers-reduced-motion: reduce) {
          .carta, .carta img { transition: none; }
          .carta:hover, .carta[aria-selected='true'] { transform: none; }
          .carta img { transform: none; }
        }
      `}</style>
      <style jsx global>{`
        /* Estilos compartidos de los paneles (componentes hijos de esta página). */
        .asesor-panel { margin-top: 24px; scroll-margin-top: 80px; }
        .tarjeta { box-sizing: border-box; position: relative; overflow: hidden; background: var(--c-tarjeta); border: 1px solid var(--c-borde); border-radius: var(--r-xl); box-shadow: var(--sombra-1); padding: 22px 18px; min-width: 0; }
        .tarjeta::before { content: ''; position: absolute; inset: 0 0 auto; height: 4px; background: linear-gradient(90deg, var(--c-cian), var(--c-teal)); }
        .tarjeta h2, .seccion > h2 { font-size: var(--t-xl); letter-spacing: -0.01em; margin: 0 0 6px; line-height: 1.2; }
        .tarjeta .sub-p, .seccion > .sub-p { color: var(--c-texto-3); font-size: var(--t-sm); margin: 0 0 18px; max-width: 70ch; line-height: 1.6; }
        .seccion { margin-top: 40px; scroll-margin-top: 80px; }
        .cuerpo :focus-visible { outline: 3px solid var(--c-teal); outline-offset: 2px; }
        .cuerpo .oscura :focus-visible { outline-color: var(--c-cian); }
        .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
        .zona { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 28px 16px; border: 2px dashed #8fa3b3; border-radius: var(--r-lg); background: var(--c-fondo); transition: border-color var(--d-rapida), background var(--d-rapida); }
        .zona.activa { border-color: var(--c-teal); background: #dff1f5; }
        .zona strong { font-size: var(--t-base); overflow-wrap: anywhere; }
        .zona small { color: var(--c-texto-3); font-size: var(--t-xs); }
        .cuerpo .btn { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 10px 20px; border-radius: var(--r-pill); font: inherit; font-weight: 700; font-size: var(--t-sm); cursor: pointer; border: 1px solid transparent; text-decoration: none; max-width: 100%; text-align: center; }
        .cuerpo .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-pri { background: var(--c-azul); color: var(--c-cian); }
        .btn-pri:hover:not(:disabled) { background: var(--c-azul-3); }
        .btn-sec { background: #fff; color: var(--c-teal); border-color: var(--c-teal) !important; }
        .btn-cian { background: var(--c-cian); color: var(--c-azul); }
        .btn-borde { background: transparent; color: var(--c-claro); border-color: var(--c-apagado) !important; }
        label.btn { margin: 0; }
        label.btn:focus-within { outline: 3px solid var(--c-teal); outline-offset: 2px; }
        .acciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 16px; }
        .barra-prog { height: 8px; border-radius: var(--r-pill); background: var(--c-claro-2); overflow: hidden; width: 100%; }
        .barra-prog i { display: block; height: 100%; background: linear-gradient(90deg, var(--c-cian), var(--c-teal)); border-radius: inherit; transition: width var(--d-media); }
        .barra-prog.indef i { width: 40%; animation: asesor-va 1.4s ease-in-out infinite; }
        @keyframes asesor-va { from { transform: translateX(-100%); } to { transform: translateX(250%); } }
        .girando { width: 36px; height: 36px; border-radius: 50%; border: 4px solid var(--c-claro-2); border-top-color: var(--c-teal); animation: asesor-gira 0.9s linear infinite; }
        @keyframes asesor-gira { to { transform: rotate(360deg); } }
        .alerta { padding: 14px 16px; border-radius: var(--r-md); font-size: var(--t-sm); line-height: 1.55; overflow-wrap: anywhere; }
        .alerta.error { background: var(--c-error-bg); color: var(--c-error); }
        .alerta.aviso { background: var(--c-aviso-bg); color: var(--c-aviso); }
        .alerta.ok { background: var(--c-ok-bg); color: var(--c-ok); }
        .hallazgos { list-style: none; margin: 16px 0 0; padding: 0; display: grid; gap: 10px; }
        .hallazgos li { border: 1px solid var(--c-borde); border-radius: var(--r-md); padding: 14px; display: grid; gap: 6px; min-width: 0; }
        .hallazgos small { color: var(--c-texto-3); font-size: var(--t-xs); }
        .etiq { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: var(--r-pill); font-size: var(--t-xs); font-weight: 700; margin-right: 6px; }
        .alta { background: var(--c-error-bg); color: var(--c-error); }
        .media { background: var(--c-aviso-bg); color: var(--c-aviso); }
        .frag { font-family: var(--f-mono); font-size: var(--t-xs); background: var(--c-fondo); padding: 8px 10px; border-radius: var(--r-sm); overflow-wrap: anywhere; }
        .sug { font-size: var(--t-sm); color: var(--c-texto-2); }
        .cifras { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); gap: 12px; margin: 16px 0 0; }
        .cifras div { background: var(--c-fondo); border-radius: var(--r-md); padding: 14px; display: flex; flex-direction: column-reverse; }
        .cifras dt { font-size: var(--t-xs); color: var(--c-texto-3); text-transform: uppercase; letter-spacing: 0.06em; }
        .cifras dd { margin: 0 0 4px; font-size: 1.5rem; font-weight: 700; }
        .semaforo { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 10px; }
        .semaforo li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; align-items: start; padding: 14px; border: 1px solid var(--c-borde); border-radius: var(--r-md); }
        .luz { width: 14px; height: 14px; border-radius: 50%; margin-top: 4px; grid-row: span 2; }
        .luz.v { background: #1f9d55; } .luz.a { background: #d99a00; } .luz.r { background: #c0392b; }
        .semaforo p { margin: 0; font-size: var(--t-sm); color: var(--c-texto-2); }
        .cuerpo fieldset { border: 1px solid var(--c-borde); border-radius: var(--r-lg); padding: 14px; margin: 0 0 14px; min-width: 0; }
        .cuerpo legend { font-weight: 700; padding: 0 6px; }
        .cuerpo label:not(.btn):not(.check) { display: block; font-size: var(--t-sm); font-weight: 600; color: var(--c-texto-2); margin-bottom: 4px; }
        .cuerpo input[type='text'], .cuerpo input[type='number'], .cuerpo input[type='password'], .cuerpo input[type='search'] { box-sizing: border-box; width: 100%; min-height: 44px; font: inherit; font-size: 16px; padding: 10px 12px; border: 1px solid #8fa3b3; border-radius: var(--r-md); background: #fff; color: var(--c-texto); }
        .fila { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin-bottom: 10px; align-items: end; }
        .suma { font-size: var(--t-sm); font-weight: 700; color: var(--c-ok); }
        .suma.mal { color: var(--c-error); }
        .tabla-env { overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--c-borde); border-radius: var(--r-md); }
        .tabla-env table { border-collapse: collapse; width: 100%; min-width: 560px; font-size: var(--t-sm); }
        .tabla-env th, .tabla-env td { padding: 10px; border-bottom: 1px solid var(--c-borde); text-align: left; vertical-align: middle; }
        .tabla-env thead th { background: var(--c-fondo); font-size: var(--t-xs); text-transform: uppercase; letter-spacing: 0.04em; color: var(--c-texto-3); }
        .tabla-env td input[type='number'] { width: 76px; }
        .tabla-env td input[type='text'] { min-width: 180px; }
        .podio { list-style: none; padding: 0; margin: 12px 0 0; display: grid; gap: 10px; }
        .podio li { display: flex; justify-content: space-between; gap: 12px; padding: 14px; border-radius: var(--r-md); background: var(--c-fondo); flex-wrap: wrap; }
        .podio li.gana { background: var(--c-azul); color: var(--c-claro); }
        .podio li.gana strong { color: var(--c-cian); }
        .buscar { display: flex; flex-direction: column; gap: 10px; }
        .resultados { list-style: none; padding: 0; margin: 16px 0 0; display: grid; gap: 10px; }
        .resultados li { border-left: 4px solid var(--c-teal); background: var(--c-fondo); border-radius: 0 var(--r-md) var(--r-md) 0; padding: 12px 14px; font-size: var(--t-sm); line-height: 1.6; }
        .cita { font-size: var(--t-xs); color: var(--c-teal); font-weight: 700; margin-top: 6px; }
        .respuesta { white-space: pre-wrap; margin-top: 12px; }
        .check { display: flex; align-items: center; gap: 10px; min-height: 44px; font-size: var(--t-sm); font-weight: 600; margin: 0; cursor: pointer; }
        .check input { width: 22px; height: 22px; flex: 0 0 auto; accent-color: var(--c-teal); }
        .prog-total { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; font-weight: 700; font-size: var(--t-sm); white-space: nowrap; }
        .fases { list-style: none; padding: 0; margin: 0; display: grid; gap: 10px; }
        .fases details { border: 1px solid var(--c-borde); border-radius: var(--r-lg); background: #fff; }
        .fases summary { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 52px; padding: 10px 14px; cursor: pointer; font-weight: 700; list-style: none; }
        .fases summary::-webkit-details-marker { display: none; }
        .fases summary small { color: var(--c-texto-3); font-weight: 600; white-space: nowrap; }
        .fases .dentro { padding: 0 14px 10px; }
        .humanos { font-size: var(--t-xs); color: var(--c-texto-3); margin: 6px 0 0; line-height: 1.5; }
        .pasos { margin: 0 0 16px; padding-left: 1.3em; display: grid; gap: 8px; font-size: var(--t-sm); }
        .oscura { background: var(--c-azul); color: var(--c-claro); border-color: var(--c-azul-3); }
        .oscura .sub-p, .oscura .pasos { color: var(--c-claro-2); }
        .cuerpo .oscura label:not(.btn) { color: var(--c-claro); }
        .oscura a { color: var(--c-cian); }
        .oscura code { color: var(--c-cian-suave); }
        .autoria { margin-top: 40px; font-size: var(--t-sm); color: var(--c-texto-2); line-height: 1.65; }
        .autoria h2 { font-size: var(--t-lg) !important; }
        .autoria p { margin: 0; }
        .autoria a { color: var(--c-teal); font-weight: 700; }
        .rejilla-2 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
        @media (min-width: 600px) {
          .buscar { flex-direction: row; } .buscar input { flex: 1; }
          .fila { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); }
          .tarjeta { padding: 26px 24px; }
        }
        @media (min-width: 900px) {
          .rejilla-2 { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: start; }
          .hallazgos li { grid-template-columns: 240px minmax(0, 1fr); }
          .hallazgos .cab-h { grid-row: span 2; }
        }
        @media (min-width: 1280px) { .tarjeta { padding: 32px; } }
        @media (min-width: 1920px) { html { font-size: 17px; } .app { --ancho-max: 1440px; } }
        @media (min-width: 2560px) { html { font-size: 19px; } .app { --ancho-max: 1680px; } }
        @media (prefers-reduced-motion: reduce) {
          .girando, .barra-prog.indef i { animation: none; }
          .zona, .barra-prog i { transition: none; }
        }
      `}</style>
    </div>
  );
}

type Ejecutar = <T>(fn: (tk: string) => Promise<T>) => Promise<T>;

// Panel de herramienta que recibe un .docx: vacío → procesando → resultado | error, con estado real de React.
function PanelDocx<T>({ id, activa, titulo, sub, ruta, procesando, resultado, ejecutar, rango }: {
  id: IdHerramienta; activa: IdHerramienta; titulo: string; sub: string; ruta: string; procesando: string;
  resultado: (r: T) => ReactNode; ejecutar: Ejecutar; rango?: boolean;
}) {
  const [estado, setEstado] = useState<Estado<T>>({ ver: 'vacio' });
  const [arrastrando, setArrastrando] = useState(false);
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const titulo_ = useRef<HTMLHeadingElement>(null);

  async function enviar(f: File | undefined) {
    if (!f) return;
    const invalido = validarDocx(f);
    if (invalido) { setEstado({ ver: 'error', archivo: f.name, error: invalido }); return; }
    setEstado({ ver: 'procesando', archivo: f.name });
    const q = new URLSearchParams();
    if (rango && /^\d{4}$/.test(desde)) q.set('desde', desde);
    if (rango && /^\d{4}$/.test(hasta)) q.set('hasta', hasta);
    const qs = q.toString();
    try {
      const datos = await ejecutar((tk) => llamar<T>(qs ? `${ruta}?${qs}` : ruta, tk, f));
      setEstado({ ver: 'resultado', archivo: f.name, datos });
    } catch (e) {
      setEstado({ ver: 'error', archivo: f.name, error: e instanceof Error ? e.message : 'No se pudo procesar el archivo.' });
    }
  }

  function soltar(e: DragEvent) {
    e.preventDefault(); setArrastrando(false);
    if (estado.ver !== 'procesando') enviar(e.dataTransfer.files[0]);
  }

  // El botón pulsado desaparece al reiniciar: se devuelve el foco al título del panel.
  const otro = () => { setEstado({ ver: 'vacio' }); titulo_.current?.focus(); };

  return (
    <section className="asesor-panel tarjeta" id={`p-${id}`} role="tabpanel" aria-labelledby={`t-${id}`} hidden={activa !== id} tabIndex={0}>
      <h2 ref={titulo_} tabIndex={-1}>{titulo}</h2>
      <p className="sub-p">{sub}</p>
      {rango && estado.ver === 'vacio' && (
        <div className="fila">
          <div><label htmlFor={`${id}-desde`}>Año mínimo de las referencias (opcional)</label><input id={`${id}-desde`} type="number" inputMode="numeric" min={1900} max={2100} value={desde} onChange={(e) => setDesde(e.target.value)} /></div>
          <div><label htmlFor={`${id}-hasta`}>Año máximo (opcional)</label><input id={`${id}-hasta`} type="number" inputMode="numeric" min={1900} max={2100} value={hasta} onChange={(e) => setHasta(e.target.value)} /></div>
        </div>
      )}
      {estado.ver === 'vacio' && (
        <div className={`zona${arrastrando ? ' activa' : ''}`} onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }} onDragLeave={() => setArrastrando(false)} onDrop={soltar}>
          <strong>Arrastre su documento aquí</strong>
          <small>Formato .docx · máximo 4 MB</small>
          <label className="btn btn-pri">
            Seleccionar archivo
            <input className="sr-only" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => enviar(e.target.files?.[0])} />
          </label>
        </div>
      )}
      {estado.ver === 'procesando' && (
        <div className="zona" role="status">
          <div className="girando" aria-hidden="true" />
          <strong>{procesando}: «{estado.archivo}»</strong>
          <div className="barra-prog indef" style={{ maxWidth: 320 }} aria-hidden="true"><i /></div>
        </div>
      )}
      {estado.ver === 'error' && (
        <>
          <div className="alerta error" role="alert"><strong>No se pudo procesar el archivo.</strong> {estado.error}</div>
          <div className="acciones"><button className="btn btn-sec" type="button" onClick={otro}>Elegir otro archivo</button></div>
        </>
      )}
      <div aria-live="polite">
        {estado.ver === 'resultado' && estado.datos !== undefined && (
          <>
            {resultado(estado.datos)}
            <div className="acciones"><button className="btn btn-sec" type="button" onClick={otro}>Revisar otro documento</button></div>
          </>
        )}
      </div>
    </section>
  );
}

type Crit = { id: string; nombre: string; peso: string };
type Alt = { id: string; nombre: string; valores: Record<string, string>; fuente: string };
let secuencia = 3;
const nuevoId = (p: string) => `${p}${++secuencia}`;

// shortcut: un DOI por alternativa se aplica a todos sus puntajes; si se exige fuente por celda, añadir una columna por criterio.
function PanelMatriz({ activa, ejecutar }: { activa: IdHerramienta; ejecutar: Ejecutar }) {
  const [decision, setDecision] = useState('');
  const [crits, setCrits] = useState<Crit[]>(() => [{ id: 'c1', nombre: '', peso: '' }, { id: 'c2', nombre: '', peso: '' }]);
  // El servidor exige entre 3 y 20 alternativas y hasta 20 criterios (docs/asesor-api.md).
  const [alts, setAlts] = useState<Alt[]>(() => [1, 2, 3].map((n) => ({ id: `a${n}`, nombre: '', valores: {}, fuente: '' })));
  const [estado, setEstado] = useState<Estado<ResultadoMatriz>>({ ver: 'vacio' });
  const suma = crits.reduce((s, c) => s + (Number(c.peso) || 0), 0);

  const setCrit = (i: number, k: keyof Crit, v: string) => setCrits(crits.map((c, j) => (j === i ? { ...c, [k]: v } : c)));
  const setAlt = (i: number, cambio: Partial<Alt>) => setAlts(alts.map((a, j) => (j === i ? { ...a, ...cambio } : a)));

  async function calcular(e: React.FormEvent) {
    e.preventDefault();
    if (estado.ver === 'procesando') return;
    const datos: DatosMatriz = {
      decision: decision.trim() || undefined,
      criterios: crits.map((c) => ({ id: c.id, nombre: c.nombre.trim(), peso: Number(c.peso) })),
      alternativas: alts.map((a) => ({
        id: a.id, nombre: a.nombre.trim(),
        puntajes: Object.fromEntries(crits.map((c) => [c.id, { valor: Number(a.valores[c.id]), fuente: a.fuente.trim() }])),
      })),
    };
    setEstado({ ver: 'procesando' });
    try {
      setEstado({ ver: 'resultado', datos: await ejecutar((tk) => llamar<ResultadoMatriz>('/api/asesor_matriz', tk, datos)) });
    } catch (err) {
      setEstado({ ver: 'error', error: err instanceof Error ? err.message : 'No se pudo calcular la matriz.' });
    }
  }

  const ocupado = estado.ver === 'procesando';
  const r = estado.ver === 'resultado' ? estado.datos : undefined;
  return (
    <section className="asesor-panel tarjeta" id="p-mat" role="tabpanel" aria-labelledby="t-mat" hidden={activa !== 'mat'} tabIndex={0}>
      <h2>Matriz de alternativas</h2>
      <p className="sub-p">Compare alternativas tecnológicas con criterios ponderados y respalde cada puntaje con un DOI. Obtiene el ranking, el análisis de sensibilidad, el Excel y el registro de decisión (ADR).</p>
      <form onSubmit={calcular}>
        <fieldset>
          <legend>Decisión</legend>
          <label htmlFor="m-decision">¿Qué se decide?</label>
          <input id="m-decision" type="text" maxLength={200} value={decision} onChange={(e) => setDecision(e.target.value)} placeholder="Motor de base de datos" />
        </fieldset>
        <fieldset>
          <legend>Criterios (los pesos deben sumar 100)</legend>
          {crits.map((c, i) => (
            <div className="fila" key={c.id}>
              <div><label htmlFor={`m-${c.id}`}>Criterio {i + 1}</label><input id={`m-${c.id}`} type="text" required value={c.nombre} onChange={(e) => setCrit(i, 'nombre', e.target.value)} /></div>
              <div><label htmlFor={`m-${c.id}-p`}>Peso</label><input id={`m-${c.id}-p`} type="number" inputMode="decimal" required min={0} max={100} step="any" value={c.peso} onChange={(e) => setCrit(i, 'peso', e.target.value)} /></div>
            </div>
          ))}
          <p className={`suma${Math.abs(suma - 100) > 1e-6 ? ' mal' : ''}`} aria-live="polite">Suma de pesos: {suma} de 100</p>
          <div className="acciones">
            <button className="btn btn-sec" type="button" disabled={crits.length >= 20} onClick={() => setCrits([...crits, { id: nuevoId('c'), nombre: '', peso: '' }])}>Añadir criterio</button>
            {crits.length > 1 && <button className="btn btn-sec" type="button" onClick={() => setCrits(crits.slice(0, -1))}>Quitar el último criterio</button>}
          </div>
        </fieldset>
        <fieldset>
          <legend>Alternativas y puntajes de 1 a 5</legend>
          <div className="tabla-env" tabIndex={0} role="region" aria-label="Tabla de puntajes; se desplaza en horizontal">
            <table>
              <thead><tr><th scope="col">Alternativa</th>{crits.map((c, i) => <th scope="col" key={c.id}>{c.nombre || `Criterio ${i + 1}`}</th>)}<th scope="col">DOI de respaldo</th></tr></thead>
              <tbody>
                {alts.map((a, i) => {
                  const n = a.nombre || `Alternativa ${i + 1}`;
                  return (
                    <tr key={a.id}>
                      <th scope="row"><input type="text" required aria-label={`Nombre de la alternativa ${i + 1}`} value={a.nombre} onChange={(e) => setAlt(i, { nombre: e.target.value })} /></th>
                      {crits.map((c, k) => (
                        <td key={c.id}><input type="number" inputMode="decimal" required min={1} max={5} step="any" aria-label={`${n}, ${c.nombre || `criterio ${k + 1}`}`} value={a.valores[c.id] ?? ''} onChange={(e) => setAlt(i, { valores: { ...a.valores, [c.id]: e.target.value } })} /></td>
                      ))}
                      <td><input type="text" required pattern=".*10\.\d{4,9}/.+" title="Incluya un DOI con la forma 10.xxxx/..." aria-label={`${n}, DOI`} value={a.fuente} onChange={(e) => setAlt(i, { fuente: e.target.value })} placeholder="10.xxxx/..." /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="acciones">
            <button className="btn btn-sec" type="button" disabled={alts.length >= 20} onClick={() => setAlts([...alts, { id: nuevoId('a'), nombre: '', valores: {}, fuente: '' }])}>Añadir alternativa</button>
            {alts.length > 3 && <button className="btn btn-sec" type="button" onClick={() => setAlts(alts.slice(0, -1))}>Quitar la última alternativa</button>}
            <button className="btn btn-pri" type="submit" disabled={ocupado}>{ocupado ? 'Calculando…' : 'Calcular'}</button>
          </div>
        </fieldset>
      </form>
      {ocupado && <div className="zona" role="status"><div className="girando" aria-hidden="true" /><strong>Calculando y generando documentos</strong></div>}
      {estado.ver === 'error' && <div className="alerta error" role="alert"><strong>Revise los datos.</strong> {estado.error}</div>}
      <div aria-live="polite">
        {r && (
          <>
            <h3>Las tres mejores alternativas</h3>
            <ol className="podio">
              {r.top3.map((f, i) => (
                <li key={f.id} className={i === 0 ? 'gana' : undefined}>
                  <span>{i + 1}. {i === 0 ? <><strong>{f.nombre}</strong> · alternativa elegida</> : f.nombre}</span>
                  <span>{f.puntaje.toFixed(2).replace('.', ',')} / 5</span>
                </li>
              ))}
            </ol>
            <p className={`alerta ${r.estable ? 'ok' : 'aviso'}`} style={{ marginTop: 12 }}>
              {r.estable ? 'La alternativa elegida se mantiene al variar cada peso ±20 %.' : 'Decisión sensible: con una variación de ±20 % en algún peso cambia la alternativa elegida. El detalle está en el ADR.'}
            </p>
            <div className="acciones">
              <button className="btn btn-pri" type="button" onClick={() => descargar(r.excel)}>Descargar Excel</button>
              <button className="btn btn-sec" type="button" onClick={() => descargar(r.adr)}>Descargar ADR (.docx)</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Normativa() {
  const router = useRouter();
  const [pregunta, setPregunta] = useState('');
  const [redactarConClave, setRedactarConClave] = useState(true);
  const [reglas, setReglas] = useState<Regla[] | null>(null);
  const [respuesta, setRespuesta] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function consultar(e: React.FormEvent) {
    e.preventDefault();
    if (pregunta.trim().length < 4) { setAviso('Escriba su pregunta sobre la normativa.'); return; }
    setOcupado(true); setAviso(''); setRespuesta(''); setReglas(null);
    try {
      const tk = await token();
      if (!tk) { router.replace(DESTINO); throw new Error('Su sesión terminó. Inicie sesión de nuevo.'); }
      const r = await fetch(`/api/asesor/normativa?q=${encodeURIComponent(pregunta)}`, { headers: { authorization: `Bearer ${tk}` } });
      const j = await r.json().catch(() => null);
      if (r.status === 401) router.replace(DESTINO);
      if (!r.ok || !Array.isArray(j?.resultados)) throw new Error(j?.error ?? 'No se pudo consultar la normativa.');
      setReglas(j.resultados);
      let k: string | null = null;
      try { k = localStorage.getItem(K_CLAVE); } catch { /* sin almacenamiento: solo se muestran las reglas */ }
      if (redactarConClave && k && j.resultados.length) setRespuesta(await redactar(k, pregunta, j.resultados));
    } catch (err) {
      setAviso(err instanceof Error ? err.message : 'No se pudo completar la consulta.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="seccion" id="normativa" aria-labelledby="h-norm">
      <h2 id="h-norm">Pregunte a la normativa</h2>
      <p className="sub-p">Busque en las reglas literales del reglamento, el formato, el protocolo de IA y las rúbricas de titulación. Cada resultado indica la fuente y la página.</p>
      <div className="tarjeta">
        <form className="buscar" role="search" onSubmit={consultar}>
          <label className="sr-only" htmlFor="q">Pregunta sobre la normativa</label>
          <input id="q" type="search" maxLength={300} value={pregunta} onChange={(e) => { setPregunta(e.target.value); setAviso(''); }} placeholder="Escriba su pregunta" />
          <button className="btn btn-pri" type="submit" disabled={ocupado}>{ocupado ? 'Buscando…' : 'Buscar'}</button>
        </form>
        <label className="check"><input type="checkbox" checked={redactarConClave} onChange={(e) => setRedactarConClave(e.target.checked)} /> Redactar una respuesta con mi clave de Anthropic</label>
        <div aria-live="polite">
          {aviso && <p className="alerta aviso">{aviso}</p>}
          {respuesta && <div className="alerta ok respuesta"><strong>Respuesta redactada:</strong> {respuesta} Contraste siempre con el texto original.</div>}
          {reglas && (reglas.length ? (
            <ul className="resultados">
              {reglas.map((r) => (
                <li key={r.id}>«{r.cita}»<div className="cita">{r.fuente} · página {r.pagina}{r.bloqueante ? ' · bloqueante' : ''}</div></li>
              ))}
            </ul>
          ) : <p className="sub-p" style={{ marginTop: 12 }}>No hay una regla que responda esa pregunta. Pruebe con otras palabras.</p>)}
        </div>
      </div>
    </section>
  );
}

function MiProyecto() {
  const [avance, setAvance] = useState<Avance>({});
  useEffect(() => {
    try { const g = JSON.parse(localStorage.getItem(K_AVANCE) ?? '{}'); if (g && typeof g === 'object') setAvance(g); } catch { /* almacenamiento bloqueado: funciona sin recordar */ }
  }, []);
  function marcar(id: string) {
    const nuevo = { ...avance, [id]: !avance[id] };
    setAvance(nuevo);
    try { localStorage.setItem(K_AVANCE, JSON.stringify(nuevo)); } catch { /* sin almacenamiento */ }
  }
  const total = fases.reduce((s, f) => s + f.entregables.length, 0);
  const hechos = fases.reduce((s, f) => s + f.entregables.filter((e) => avance[`${f.n}:${e}`]).length, 0);
  const pct = total ? Math.round((100 * hechos) / total) : 0;

  return (
    <section className="tarjeta" id="proyecto" aria-labelledby="h-proy">
      <h2 id="h-proy">Mi proyecto</h2>
      <p className="sub-p">Marque los entregables cumplidos en cada fase. El avance se guarda en este navegador.</p>
      <div className="prog-total">
        <span>{hechos} de {total}</span>
        <div className="barra-prog" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Progreso del proyecto"><i style={{ width: `${pct}%` }} /></div>
        <span>{pct}&nbsp;%</span>
      </div>
      <ul className="fases">
        {fases.map((f) => {
          const n = f.entregables.filter((e) => avance[`${f.n}:${e}`]).length;
          return (
            <li key={f.n}>
              <details>
                <summary>Fase {f.n} · {f.nombre} <small>{n} de {f.entregables.length}</small></summary>
                <div className="dentro">
                  {f.entregables.map((e) => {
                    const id = `${f.n}:${e}`;
                    return <label key={id} className="check"><input type="checkbox" checked={Boolean(avance[id])} onChange={() => marcar(id)} /> {e}</label>;
                  })}
                  {f.humanos.length > 0 && <p className="humanos"><strong>A cargo de los estudiantes:</strong> {f.humanos.join('; ')}.</p>}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function MiClave() {
  const [clave, setClave] = useState('');
  const [guardada, setGuardada] = useState(false);
  const [aviso, setAviso] = useState('');
  useEffect(() => {
    try { setGuardada(Boolean(localStorage.getItem(K_CLAVE))); } catch { /* sin almacenamiento */ }
  }, []);

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    const c = clave.trim();
    if (!/^sk-ant-[\w-]{20,}$/.test(c)) { setAviso('La clave debe empezar con «sk-ant-». Cópiela completa desde la consola de Anthropic.'); return; }
    try { localStorage.setItem(K_CLAVE, c); } catch { setAviso('Este navegador bloquea el almacenamiento; no se pudo guardar la clave.'); return; }
    setClave(''); setGuardada(true); setAviso('Clave guardada en este navegador.');
  }
  function borrar() {
    try { localStorage.removeItem(K_CLAVE); } catch { /* sin almacenamiento */ }
    setGuardada(false); setAviso('Clave eliminada de este navegador.');
  }

  return (
    <section className="tarjeta oscura" aria-labelledby="h-clave">
      <h2 id="h-clave">Mi clave de Anthropic</h2>
      <p className="sub-p">Solo se necesita para la respuesta redactada de «Pregunte a la normativa». El consumo queda en su propia cuenta.</p>
      <ol className="pasos">
        <li>Ingrese a <a href="https://console.anthropic.com" target="_blank" rel="noopener noreferrer">console.anthropic.com</a>, cree su cuenta, cargue saldo y fije un límite de gasto.</li>
        <li>Abra la sección «API Keys» y pulse «Create Key».</li>
        <li>Copie la clave (comienza con <code>sk-ant-</code>) y péguela en el campo inferior.</li>
      </ol>
      <form onSubmit={guardar}>
        <label htmlFor="clave">Clave de API</label>
        <input id="clave" type="password" autoComplete="off" spellCheck={false} placeholder={guardada ? 'Clave conectada en este navegador' : 'sk-ant-…'} value={clave} onChange={(e) => { setClave(e.target.value); setAviso(''); }} aria-describedby="clave-aviso" />
        <p id="clave-aviso" className="alerta aviso" style={{ margin: '12px 0 0' }}>La clave se guarda únicamente en este navegador y se envía directamente a Anthropic. No se almacena en nuestros servidores.</p>
        <div className="acciones">
          <button className="btn btn-cian" type="submit">Guardar en este navegador</button>
          {guardada && <button className="btn btn-borde" type="button" onClick={borrar}>Borrar clave</button>}
        </div>
      </form>
      <p role="status" className="sub-p" style={{ margin: '10px 0 0' }}>{aviso}</p>
    </section>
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
