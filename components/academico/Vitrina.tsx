import { useEffect, useRef, useState, type CSSProperties } from 'react';
import OBRAS from './vitrina.json';

type Obra = (typeof OBRAS)[number];
const ruta = (f: string) => `/academico/vitrina/${f}`;
const PASO = 360 / OBRAS.length;
// Radio mínimo para que las tarjetas de 270 px no se atraviesen entre sí.
const RADIO = Math.max(580, Math.ceil(150 / Math.tan(Math.PI / OBRAS.length)));

// Expedientes de trabajos entregados: carrusel 3D en escritorio, columna en celular y visor de páginas.
export default function Vitrina() {
  const anillo = useRef<HTMLDivElement>(null);
  const visor = useRef<HTMLDialogElement>(null);
  const angulo = useRef(0);
  const encima = useRef(false);
  const inicio = useRef<number | null>(null);
  const [gira, setGira] = useState(true);
  const [obra, setObra] = useState<Obra | null>(null);

  const pintar = () => {
    const el = anillo.current;
    if (!el) return;
    el.style.transform = `translateZ(${-RADIO}px) rotateY(${angulo.current}deg)`;
    Array.from(el.children as HTMLCollectionOf<HTMLElement>).forEach((c, k) => {
      const frente = Math.cos(((k * PASO + angulo.current) * Math.PI) / 180);
      c.style.opacity = String(frente > 0 ? 0.25 + 0.75 * frente : 0);
      c.style.pointerEvents = frente > 0.5 ? 'auto' : 'none';
    });
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setGira(false);
    pintar();
  }, []);

  useEffect(() => {
    if (!gira || obra) return undefined;
    let raf = requestAnimationFrame(function cuadro() {
      if (!encima.current) { angulo.current -= 0.07; pintar(); }
      raf = requestAnimationFrame(cuadro);
    });
    return () => cancelAnimationFrame(raf);
  }, [gira, obra]);

  useEffect(() => {
    if (obra) visor.current?.showModal();
  }, [obra]);

  const irA = (nuevo: number) => {
    setGira(false);
    angulo.current = nuevo;
    if (anillo.current) anillo.current.style.transition = 'transform 0.6s';
    pintar();
    setTimeout(() => { if (anillo.current) anillo.current.style.transition = ''; }, 650);
  };
  const mover = (s: number) => irA(Math.round(angulo.current / PASO + s) * PASO);

  return (
    <>
      <div
        className="escena"
        onPointerDown={(e) => { inicio.current = e.clientX; }}
        onPointerUp={(e) => { const d = inicio.current === null ? 0 : e.clientX - inicio.current; if (Math.abs(d) > 40) mover(d > 0 ? 1 : -1); inicio.current = null; }}
      >
        <div className="anillo" ref={anillo} onPointerEnter={(e) => { if (e.pointerType === 'mouse') encima.current = true; }} onPointerLeave={() => { encima.current = false; }}>
          {OBRAS.map((o, k) => (
            <button key={o.id} type="button" className="exp" style={{ transform: `rotateY(${k * PASO}deg) translateZ(${RADIO}px)` }} onClick={() => setObra(o)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) irA(-k * PASO); }}>
              <span className="abanico">
                {[...o.p].reverse().map((f, i) => (
                  // eslint-disable-next-line @next/next/no-img-element -- páginas locales ya optimizadas
                  <img key={f} src={ruta(f)} alt="" loading="lazy" draggable={false} style={{ '--i': i - (o.p.length - 1) / 2 } as CSSProperties} />
                ))}
              </span>
              <b>{o.t}</b>
              <span className="dato">{o.a}</span>
              <span className="dato">{o.s} · {o.p.length === 1 ? '1 lámina' : `${o.p.length} páginas de muestra`}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="ctl">
        <button type="button" onClick={() => mover(1)} aria-label="Trabajo anterior">‹</button>
        <button type="button" onClick={() => setGira((g) => !g)}>{gira ? 'Pausar' : 'Girar'}</button>
        <button type="button" onClick={() => mover(-1)} aria-label="Trabajo siguiente">›</button>
      </div>
      <dialog ref={visor} aria-label={obra?.t} onClose={() => setObra(null)}>
        <div className="barra">
          <strong>{obra?.t}</strong>
          <button type="button" onClick={() => visor.current?.close()}>Cerrar</button>
        </div>
        {obra?.p.map((f, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- páginas locales ya optimizadas
          <img key={f} src={ruta(f)} alt={`${obra.t}, página de muestra ${i + 1}`} />
        ))}
      </dialog>
      <style jsx>{`
        .escena { perspective: 1600px; height: 500px; overflow: hidden; display: grid; place-items: center; touch-action: pan-y; }
        .anillo { position: relative; width: 270px; height: 420px; transform-style: preserve-3d; }
        .exp { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 14px; border-radius: 20px; background: linear-gradient(165deg, #10283d, #071726); border: 1px solid rgba(4, 235, 255, 0.25); box-shadow: 0 30px 60px rgba(0, 0, 0, 0.45); color: var(--c-claro); font: inherit; text-align: left; cursor: pointer; backface-visibility: hidden; }
        .exp:hover, .exp:focus-visible { border-color: var(--c-cian); box-shadow: 0 0 40px rgba(4, 235, 255, 0.35); }
        .abanico { display: block; position: relative; height: 245px; flex: none; }
        .abanico img { position: absolute; left: 50%; top: 8px; width: 155px; height: 220px; object-fit: contain; border-radius: 6px; background: #fff; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45); transform-origin: 50% 100%; transform: translateX(-50%) rotate(calc(var(--i) * 5deg)); transition: transform 0.45s var(--ease); }
        .exp:hover img, .exp:focus-visible img { transform: translateX(calc(-50% + var(--i) * 34px)) rotate(calc(var(--i) * 11deg)); }
        .exp b { font-size: 16px; line-height: 1.3; color: var(--c-cian); margin-top: 6px; }
        .dato { font-size: 12.5px; color: var(--c-claro-2); margin-top: 5px; }
        .ctl { display: flex; justify-content: center; gap: 10px; }
        .ctl button, .barra button { min-height: 44px; min-width: 44px; padding: 0 18px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); background: var(--c-azul-2); color: var(--c-claro); font: 600 14px var(--font-brand); cursor: pointer; }
        dialog { width: min(900px, 96vw); height: 94vh; padding: 0; border: 1px solid rgba(4, 235, 255, 0.35); border-radius: 18px; background: var(--c-azul); color: var(--c-claro); overscroll-behavior: contain; }
        dialog::backdrop { background: rgba(3, 10, 18, 0.85); }
        .barra { position: sticky; top: 0; display: flex; gap: 12px; align-items: center; justify-content: space-between; padding: 10px 16px; background: var(--c-azul-2); }
        dialog img { display: block; width: calc(100% - 32px); margin: 16px; border-radius: 8px; background: #fff; }
        @media (max-width: 639px) {
          .escena { height: auto; overflow: visible; perspective: none; display: block; }
          .anillo { width: auto; height: auto; transform: none !important; display: grid; gap: 16px; }
          .exp { position: static; transform: none !important; opacity: 1 !important; pointer-events: auto !important; min-height: 420px; }
          .ctl { display: none; }
        }
      `}</style>
    </>
  );
}
