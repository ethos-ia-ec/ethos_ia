import { useEffect, useRef, useState } from 'react';
import { WHATSAPP_PRACTICAS } from './Contacto';

const ruta = (f: string) => `/practicas/remediales/${f}`;
// El registro de empresa cierra al terminar el 10 de enero de 2027 (hora de Ecuador); después la sección no se muestra.
export const CIERRE = Date.parse('2027-01-11T00:00:00-05:00');

const DIAPOSITIVAS = [
  'Convocatoria', 'Fechas clave', 'Estudiantes ya vinculados', 'Itinerarios y actividades',
  'Cómo registrar la empresa en el SGA', 'Datos de la empresa', 'Qué pasa después de la aceptación', 'Contacto',
].map((alt, i) => ({ f: `diapositiva-${i + 1}.webp`, alt }));

const EVIDENCIAS = [1, 2].flatMap((n) => [
  { f: `carta-${n}.webp`, alt: `Carta de vinculación, estudiante ${n}` },
  { f: `cronograma-${n}-1.webp`, alt: `Cronograma aprobado, estudiante ${n}` },
  { f: `cronograma-${n}-2.webp`, alt: `Actividades programadas, estudiante ${n}` },
]);

const DATOS = [
  ['RUC', '0195187827001'],
  ['Razón social', 'ETHOSLAB S.A.S.'],
  ['Provincia y ciudad', 'Azuay · Cuenca'],
  ['Dirección', '9 de Octubre'],
  ['Representante legal', 'Marlon David Pérez Almachi'],
  ['Cargo', 'Gerente General'],
  ['Correo de contacto', 'ethos.ia.ec@gmail.com'],
  ['Teléfono', '+593 99 427 4263'],
];

export default function Remediales() {
  const visor = useRef<HTMLDialogElement>(null);
  const [hoja, setHoja] = useState<{ f: string; alt: string } | null>(null);
  const [dias, setDias] = useState<number | null>(null);
  const [copiado, setCopiado] = useState('');

  useEffect(() => { setDias(Math.ceil((CIERRE - Date.now()) / 86_400_000)); }, []);
  useEffect(() => { if (hoja) visor.current?.showModal(); }, [hoja]);

  if (dias !== null && dias <= 0) return null;

  const copiar = (etiqueta: string, valor: string) => {
    navigator.clipboard?.writeText(valor).then(() => setCopiado(etiqueta), () => {});
  };
  const miniatura = (h: { f: string; alt: string }) => (
    <button key={h.f} type="button" className="mini" onClick={() => setHoja(h)} aria-label={`Ampliar: ${h.alt}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- imagen local ya optimizada */}
      <img src={ruta(h.f)} alt={h.alt} loading="lazy" />
    </button>
  );

  return (
    <section id="remediales" aria-labelledby="t-remediales">
      <div className="caja">
        <p className="ceja">PERIODO EXTRAORDINARIO · REMEDIALES 2027</p>
        <h2 id="t-remediales">Ya estamos recibiendo <em>practicantes</em></h2>
        <p className="intro">Para estudiantes de la UNEMI con una práctica preprofesional pendiente de un periodo anterior. En este periodo no se pueden adelantar prácticas.</p>

        <div className="fechas">
          <div className="fecha fuerte">
            <span>Registro de la empresa en el SGA</span>
            <strong>Hasta el 10 de enero de 2027</strong>
            <span>{dias === null ? 'Abierto desde el 16 de diciembre de 2026' : dias === 1 ? 'Hoy es el último día' : `Quedan ${dias} días`}</span>
          </div>
          <div className="fecha">
            <span>Ejecución de la práctica</span>
            <strong>11 de enero al 13 de febrero de 2027</strong>
            <span>Informe final: 7 días desde que termina</span>
          </div>
        </div>

        <div className="acciones">
          <a className="btn primario" href={WHATSAPP_PRACTICAS} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
          <a className="btn" href={ruta('remediales-2027-ethos-ia.pdf')} target="_blank" rel="noopener">Abrir la presentación en PDF</a>
        </div>

        <h3>La convocatoria, paso a paso</h3>
        <div className="diapos">{DIAPOSITIVAS.map(miniatura)}</div>

        <h3>Datos de la empresa para el SGA</h3>
        <p className="intro">Escríbanos antes de enviar la solicitud. Pulse un dato para copiarlo.</p>
        <dl>
          {DATOS.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd><button type="button" onClick={() => copiar(k, v)}>{v}<small aria-live="polite">{copiado === k ? 'Copiado' : 'Copiar'}</small></button></dd>
            </div>
          ))}
        </dl>

        <h3>Dos estudiantes ya vinculados</h3>
        <p className="intro">Cartas de vinculación y cronogramas aprobados en el SGA UNEMI, con la identidad protegida.</p>
        <div className="hojas">{EVIDENCIAS.map(miniatura)}</div>

        <h3>Videos de la UNEMI sobre el proceso</h3>
        <div className="acciones">
          {['jkk0G8h62Kw', '80tJq7WOh0U', 'hMY5hRroZRo'].map((v, i) => (
            <a key={v} className="btn" href={`https://youtu.be/${v}`} target="_blank" rel="noopener noreferrer">Tutorial {i + 1}</a>
          ))}
        </div>
      </div>

      <dialog ref={visor} aria-label={hoja?.alt} onClose={() => setHoja(null)} onClick={() => visor.current?.close()}>
        <button type="button" autoFocus>Cerrar</button>
        {/* eslint-disable-next-line @next/next/no-img-element -- imagen local ya optimizada */}
        {hoja && <img src={ruta(hoja.f)} alt={hoja.alt} />}
      </dialog>

      <style jsx>{`
        section { padding: 56px 0; scroll-margin-top: 72px; background: var(--c-azul); color: var(--c-claro); }
        .caja { box-sizing: border-box; max-width: 1140px; margin: 0 auto; padding: 0 var(--gutter); text-align: center; }
        .ceja { margin: 0 0 10px; color: var(--c-claro-2); font: 700 12px/1.4 var(--f-mono); letter-spacing: 0.14em; }
        h2 { font: 400 clamp(2rem, 4.8vw, 3.25rem)/1.12 Georgia, 'Times New Roman', serif; margin: 0 0 14px; text-wrap: balance; }
        h2 em { font-style: normal; color: var(--c-cian); }
        h3 { font: 400 clamp(1.3rem, 2.4vw, 1.9rem)/1.2 Georgia, 'Times New Roman', serif; margin: 48px 0 12px; }
        .intro { max-width: 62ch; margin: 0 auto 20px; line-height: 1.6; color: var(--c-claro-2); }
        .fechas { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; margin: 24px 0; }
        .fecha { display: flex; flex-direction: column; gap: 8px; padding: 22px; border-radius: 22px; border: 1px solid var(--c-teal); background: var(--c-teal); }
        .fecha.fuerte { border: 2px solid var(--c-cian); box-shadow: var(--brillo-cian); }
        .fecha strong { font-size: clamp(1.4rem, 2.6vw, 2rem); line-height: 1.2; color: var(--c-claro); }
        .fuerte strong { color: var(--c-cian); }
        .fecha span { font-size: 14px; color: var(--c-claro); }
        .acciones { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
        .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 24px; border-radius: var(--r-pill); border: 1px solid var(--c-teal); background: var(--c-teal); color: var(--c-claro); font-weight: 700; font-size: 14px; text-decoration: none; }
        .btn.primario { background: var(--c-cian); border-color: var(--c-cian); color: var(--c-azul); }
        .diapos, .hojas { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
        /* :global porque las miniaturas se crean en una función aparte y styled-jsx no las marca. */
        .caja :global(.mini) { display: block; width: 100%; padding: 0; border: 1px solid var(--c-azul-3); border-radius: 14px; overflow: hidden; background: var(--c-azul-2); cursor: zoom-in; }
        .caja :global(.mini:hover), .caja :global(.mini:focus-visible) { border-color: var(--c-cian); }
        .caja :global(.mini img) { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: contain; }
        .hojas :global(.mini) { background: #fff; }
        .hojas :global(.mini img) { aspect-ratio: 1; }
        dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin: 0; text-align: left; }
        dl div { padding: 12px 16px; border-radius: 16px; background: var(--c-teal); }
        dt { font-size: 12px; color: var(--c-claro); }
        dd { margin: 0; }
        dd button { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 44px; padding: 0; border: 0; background: none; color: var(--c-claro); font: 700 16px var(--font-brand); text-align: left; overflow-wrap: anywhere; cursor: pointer; }
        small { flex: none; font-size: 12px; font-weight: 400; color: var(--c-claro); white-space: nowrap; }
        dialog { width: min(1200px, 96vw); max-height: 94vh; padding: 10px; border: 1px solid rgba(4, 235, 255, 0.35); border-radius: 18px; background: var(--c-azul-2); }
        dialog::backdrop { background: rgba(3, 10, 18, 0.88); }
        dialog button { display: block; min-height: 44px; margin: 0 0 8px auto; padding: 0 18px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); background: var(--c-azul); color: var(--c-claro); font: 600 14px var(--font-brand); cursor: pointer; }
        dialog img { display: block; width: 100%; border-radius: 10px; background: #fff; }
        @media (min-width: 640px) {
          .fechas, .diapos { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          dl { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .hojas { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (min-width: 900px) { dl { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
      `}</style>
    </section>
  );
}
