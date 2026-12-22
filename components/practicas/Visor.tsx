import { useEffect, useRef, useState } from 'react';
import { DOCUMENTOS, miniatura, type Alumno, type Clave } from './datos';
import type { Trabajo } from './Trabajos';

export type Abierto = { alumno: Alumno; clave?: Clave } | { trabajo: Trabajo } | null;

export default function Visor({ abierto, cerrar }: { abierto: Abierto; cerrar: () => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [doc, setDoc] = useState<Clave>('certificado');
  const [ancho, setAncho] = useState(true);
  const [zoom, setZoom] = useState(false);
  const alumno = abierto && 'alumno' in abierto ? abierto.alumno : null;
  const trabajo = abierto && 'trabajo' in abierto ? abierto.trabajo : null;

  useEffect(() => {
    if (!abierto) return;
    // En teléfonos el navegador no muestra un PDF incrustado: se enseña la primera página y el enlace al PDF.
    setAncho(window.innerWidth >= 900);
    setZoom(false);
    if ('alumno' in abierto) setDoc(abierto.clave ?? (abierto.alumno.documentos.certificado ? 'certificado' : 'carta'));
    if (!dialogo.current?.open) dialogo.current?.showModal();
  }, [abierto]);

  const url = alumno?.documentos[doc];

  return (
    <dialog ref={dialogo} aria-label={alumno?.nombre ?? trabajo?.titulo ?? 'Documento'} onClose={cerrar} onClick={(e) => { if (e.target === dialogo.current) dialogo.current?.close(); }}>
      <div className="tabs">
        {alumno && DOCUMENTOS.filter((d) => alumno.documentos[d.clave]).map((d) => (
          <button key={d.clave} type="button" aria-pressed={d.clave === doc} onClick={() => setDoc(d.clave)}>{d.n} {d.corto}</button>
        ))}
        {trabajo && <strong>{trabajo.titulo}</strong>}
        <button type="button" className="cerrar" onClick={() => dialogo.current?.close()}>Cerrar</button>
      </div>
      {alumno && url && (ancho ? <iframe key={url} src={`${url}#navpanes=0&view=FitH`} title={`${doc} de ${alumno.nombre}`} /> : (
        <div className="hoja">
          <a href={url} target="_blank" rel="noopener">Abrir el PDF completo ↗</a>
          {/* eslint-disable-next-line @next/next/no-img-element -- miniatura local */}
          <button type="button" className="ampliar" aria-pressed={zoom} aria-label={zoom ? 'Reducir la página' : 'Ampliar la página'} onClick={() => setZoom((z) => !z)}>
            <img className={zoom ? 'grande' : undefined} src={miniatura(alumno, doc)} alt={`Primera página: ${doc}`} />
          </button>
        </div>
      ))}
      {trabajo && (
        <div className="hoja">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagen local */}
          <img src={`/practicas/trabajos/${trabajo.img}`} alt={trabajo.titulo} />
        </div>
      )}
      <style jsx>{`
        dialog { width: min(900px, 95vw); height: 92vh; padding: 0; border: 1px solid var(--c-azul-3); border-radius: 18px; background: var(--c-azul-2); color: var(--c-claro); }
        dialog[open] { display: flex; flex-direction: column; }
        dialog::backdrop { background: rgba(3, 10, 18, 0.85); }
        .tabs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 12px; }
        button { min-height: 44px; padding: 0 16px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); background: var(--c-azul); color: var(--c-claro); font: 600 13.5px var(--font-brand); cursor: pointer; }
        button[aria-pressed='true'] { background: var(--c-cian); border-color: var(--c-cian); color: var(--c-azul); }
        .cerrar { margin-left: auto; }
        iframe { flex: 1; width: 100%; border: 0; background: #fff; }
        .hoja { flex: 1; min-height: 0; overflow: auto; }
        .hoja img { display: block; width: 100%; }
        .hoja .ampliar { display: block; width: 100%; padding: 0; border: 0; border-radius: 0; background: none; cursor: zoom-in; }
        .hoja .ampliar[aria-pressed='true'] { width: 240%; cursor: zoom-out; background: none; }
        @media (max-width: 599px) { .tabs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); } .cerrar { order: -1; grid-column: 2; margin: 0; } .tabs strong { grid-column: 1 / -1; } }
        .hoja a { display: block; padding: 14px; text-align: center; color: var(--c-cian); font-weight: 700; }
      `}</style>
    </dialog>
  );
}
