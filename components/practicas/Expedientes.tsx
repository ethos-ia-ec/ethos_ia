import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ALUMNOS, miniatura, type Alumno } from './datos';

// Carrusel 3D de expedientes: gira solo, se detiene con el puntero encima, con el botón o con el visor abierto.
export default function Expedientes({ abrir, pausado }: { abrir: (a: Alumno) => void; pausado: boolean }) {
  const anillo = useRef<HTMLDivElement>(null);
  const angulo = useRef(0);
  const encima = useRef(false);
  const inicio = useRef<number | null>(null);
  const radio = useRef(570);
  const [gira, setGira] = useState(true);
  const paso = 360 / ALUMNOS.length;

  const pintar = () => {
    const el = anillo.current;
    if (!el) return;
    el.style.transform = `translateZ(${-radio.current}px) rotateY(${angulo.current}deg)`;
    Array.from(el.children as HTMLCollectionOf<HTMLElement>).forEach((c, k) => {
      const frente = Math.cos(((k * paso + angulo.current) * Math.PI) / 180);
      c.style.opacity = String(frente > 0 ? 0.25 + 0.75 * frente : 0);
      c.style.pointerEvents = frente > 0.5 ? 'auto' : 'none';
    });
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setGira(false);
    const medir = () => {
      // Radio mínimo para que las tarjetas de 250 px no se atraviesen entre sí.
      radio.current = Math.max(540, Math.ceil(140 / Math.tan(Math.PI / ALUMNOS.length)));
      Array.from(anillo.current?.children as HTMLCollectionOf<HTMLElement>).forEach((c, k) => { c.style.transform = `rotateY(${k * paso}deg) translateZ(${radio.current}px)`; });
      pintar();
    };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  useEffect(() => {
    if (!gira || pausado) return undefined;
    let raf = requestAnimationFrame(function cuadro() {
      if (!encima.current) { angulo.current -= 0.09; pintar(); }
      raf = requestAnimationFrame(cuadro);
    });
    return () => cancelAnimationFrame(raf);
  }, [gira, pausado]);

  const irA = (nuevo: number) => {
    setGira(false);
    angulo.current = nuevo;
    if (anillo.current) anillo.current.style.transition = 'transform 0.6s';
    pintar();
    setTimeout(() => { if (anillo.current) anillo.current.style.transition = ''; }, 650);
  };
  const mover = (s: number) => irA(Math.round(angulo.current / paso + s) * paso);

  return (
    <>
      <div
        className="escena"
        onPointerDown={(e) => { inicio.current = e.clientX; }}
        onPointerUp={(e) => { const d = inicio.current === null ? 0 : e.clientX - inicio.current; if (Math.abs(d) > 40) mover(d > 0 ? 1 : -1); inicio.current = null; }}
      >
        <div className="anillo" ref={anillo} onPointerEnter={(e) => { if (e.pointerType === 'mouse') encima.current = true; }} onPointerLeave={() => { encima.current = false; }}>
          {ALUMNOS.map((a, k) => {
            const docs = (Object.keys(a.documentos) as (keyof Alumno['documentos'])[]).reverse();
            return (
              <button key={a.id} type="button" className="exp" onClick={() => abrir(a)} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) irA(-k * paso); }}>
                <span className="abanico">
                  {docs.map((c, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- miniaturas locales ya optimizadas
                    <img key={c} src={miniatura(a, c)} alt="" loading="lazy" draggable={false} style={{ '--i': i - (docs.length - 1) / 2 } as CSSProperties} />
                  ))}
                </span>
                <b>{a.nombre}</b>
                <span className="area">{a.area}</span>
                <span>{a.itinerario} · {a.horas} horas</span>
                <span>{docs.length} documentos</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="ctl">
        <button type="button" onClick={() => mover(1)} aria-label="Expediente anterior">‹</button>
        <button type="button" onClick={() => setGira((g) => !g)}>{gira ? 'Pausar' : 'Girar'}</button>
        <button type="button" onClick={() => mover(-1)} aria-label="Expediente siguiente">›</button>
      </div>
      <style jsx>{`
        .escena { perspective: 1600px; height: 470px; overflow: hidden; display: grid; place-items: center; touch-action: pan-y; }
        .anillo { position: relative; width: 250px; height: 390px; transform-style: preserve-3d; }
        .exp { position: absolute; inset: 0; display: block; padding: 14px; border-radius: 20px; background: linear-gradient(165deg, #10283d, #071726); border: 1px solid rgba(4, 235, 255, 0.25); box-shadow: 0 30px 60px rgba(0, 0, 0, 0.45); color: var(--c-claro); font: inherit; text-align: left; cursor: pointer; backface-visibility: hidden; }
        .exp:hover, .exp:focus-visible { border-color: var(--c-cian); box-shadow: 0 0 40px rgba(4, 235, 255, 0.35); }
        .abanico { display: block; position: relative; height: 225px; }
        .abanico img { position: absolute; left: 50%; top: 8px; width: 140px; height: 198px; object-fit: cover; object-position: top; border-radius: 6px; background: #fff; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45); transform-origin: 50% 100%; transform: translateX(-50%) rotate(calc(var(--i) * 5deg)); transition: transform 0.45s var(--ease); }
        .exp:hover img, .exp:focus-visible img { transform: translateX(calc(-50% + var(--i) * 34px)) rotate(calc(var(--i) * 11deg)); }
        .exp b { display: block; font-size: 19px; color: var(--c-cian); }
        .exp span:not(.abanico) { display: block; font-size: 12.5px; color: var(--c-claro-2); }
        .exp span.area { color: var(--c-claro); font-weight: 600; font-size: 13.5px; margin: 4px 0; min-height: 42px; }
        .ctl { display: flex; justify-content: center; gap: 10px; }
        .ctl button { min-height: 44px; min-width: 44px; padding: 0 18px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); background: var(--c-azul-2); color: var(--c-claro); font: 600 14px var(--font-brand); cursor: pointer; }
      `}</style>
    </>
  );
}
