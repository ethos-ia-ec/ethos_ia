import { ALUMNOS, DOCUMENTOS, miniatura, type Clave } from './datos';

// Cuatro etapas con la misma estructura, ilustradas con los documentos del primer expediente.
export default function Procedimiento({ abrir }: { abrir: (c: Clave) => void }) {
  const ejemplo = ALUMNOS[0];
  return (
    <ol>
      {DOCUMENTOS.map((d, i) => (
        <li key={d.clave}>
          <div className="cabeza">
            <span className="n" aria-hidden="true">{i + 1}</span>
            <h3>{d.titulo}</h3>
          </div>
          <p>{d.texto}</p>
          <dl><dt>{d.rol}</dt><dd>{d.quien}</dd></dl>
          <figure>
            <button type="button" onClick={() => abrir(d.clave)} aria-label={`Abrir el documento: ${d.titulo}`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- primera página local */}
              <img src={`/practicas/pasos/${d.clave}.jpg`} alt={d.evidencia} loading="lazy" />
            </button>
            <figcaption>{d.evidencia}. Pulse la hoja para abrir el documento.</figcaption>
          </figure>
        </li>
      ))}
      <style jsx>{`
        ol { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: 1fr; gap: clamp(16px, 2vw, 28px); }
        li { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: clamp(16px, 2.2vw, 32px); border-radius: 24px; border: 1px solid rgba(4, 235, 255, 0.25); background: linear-gradient(165deg, #10283d, #071726); }
        .cabeza { display: flex; align-items: center; gap: 12px; }
        .n { flex: none; display: grid; place-items: center; width: 42px; height: 42px; box-sizing: border-box; border-radius: 50%; border: 1px solid var(--c-cian); color: var(--c-cian); font: 400 19px Georgia, serif; }
        h3 { flex: 1; min-width: 0; margin: 0; font: 400 clamp(1.2rem, 1.8vw, 1.75rem)/1.2 Georgia, 'Times New Roman', serif; text-wrap: balance; }
        p { flex: 1; margin: 0; font-size: clamp(14px, 1.1vw, 17px); line-height: 1.65; color: var(--c-claro-2); text-wrap: pretty; }
        dl { margin: 0; padding-top: 12px; border-top: 1px solid rgba(4, 235, 255, 0.22); font-size: 13px; }
        dt { color: var(--c-cian); font-size: 12px; margin-bottom: 2px; }
        dd { margin: 0; }
        figure { margin: 0; min-width: 0; }
        button { display: block; width: 100%; max-width: 620px; margin: 0 auto; padding: 0; border: 0; border-radius: 8px; background: none; cursor: zoom-in; }
        button img { display: block; width: 100%; aspect-ratio: 210 / 297; object-fit: contain; border-radius: 8px; background: #fff; box-shadow: 0 18px 36px rgba(0, 0, 0, 0.5); transition: transform 0.35s var(--ease); }
        button:hover img, button:focus-visible img { transform: translateY(-4px); }
        figcaption { margin-top: 10px; font-size: 12.5px; line-height: 1.55; text-align: center; color: var(--c-claro-2); text-wrap: balance; }
        @media (min-width: 900px) { ol { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (prefers-reduced-motion: reduce) { button img { transition: none; } button:hover img, button:focus-visible img { transform: none; } }
      `}</style>
    </ol>
  );
}
