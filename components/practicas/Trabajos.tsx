import { useState } from 'react';
import trabajos from '../../data/trabajos.json';

export type Trabajo = (typeof trabajos)[number];

// Dos cintas en sentidos opuestos con lo elaborado durante las prácticas. La segunda copia solo sirve al bucle visual.
export default function Trabajos({ abrir }: { abrir: (t: Trabajo) => void }) {
  const [quieto, setQuieto] = useState(false);
  return (
    <>
      {[0, 1].map((fila) => {
        const lista = trabajos.filter((_, i) => i % 2 === fila);
        return (
          <div className="pista" key={fila}>
            <ul className={`riel ${fila ? 'inverso' : ''} ${quieto ? 'quieto' : ''}`}>
              {[...lista, ...lista].map((t, i) => (
                <li key={`${t.img}-${i}`} aria-hidden={i >= lista.length}>
                  <button type="button" tabIndex={i >= lista.length ? -1 : 0} onClick={() => abrir(t)}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- imágenes locales ya optimizadas */}
                    <i><img src={`/practicas/trabajos/${t.img}`} alt="" loading="lazy" /></i>
                    <span><small>{t.area} · {t.tipo}</small>{t.titulo}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      <div className="ctl"><button type="button" className="pausa" aria-pressed={quieto} onClick={() => setQuieto((q) => !q)}>{quieto ? 'Reanudar las cintas' : 'Pausar las cintas'}</button></div>
      <style jsx>{`
        .pista { overflow: hidden; padding: 10px 0; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
        .riel { display: flex; width: max-content; margin: 0; padding: 0; list-style: none; animation: desliza 90s linear infinite; }
        .inverso { animation-direction: reverse; }
        .pista:hover .riel, .pista:focus-within .riel { animation-play-state: paused; }
        li { padding-right: 18px; }
        li button { display: flex; flex-direction: column; width: min(320px, 80vw); height: 100%; padding: 0; overflow: hidden; border: 0; border-radius: 16px; background: var(--c-azul-2); box-shadow: 0 0 0 1px var(--c-azul-3); color: var(--c-claro); font: 600 13px/1.4 var(--font-brand), sans-serif; text-align: left; cursor: zoom-in; }
        i { display: block; height: 180px; width: 100%; overflow: hidden; background: #fff; }
        img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top left; transition: transform 0.5s; }
        li button:hover img { transform: scale(1.05); }
        span { display: block; padding: 12px 16px 14px; }
        small { display: block; color: var(--c-cian); font-weight: 500; font-size: 11.5px; }
        .quieto { animation-play-state: paused; }
        .ctl { display: flex; justify-content: center; margin-top: 8px; }
        .pausa { min-height: 46px; padding: 0 22px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); background: none; color: var(--c-claro); font: 600 14px var(--font-brand), sans-serif; cursor: pointer; }
        @keyframes desliza { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .riel { animation: none; } .pista { overflow-x: auto; } .ctl { display: none; } }
      `}</style>
    </>
  );
}
