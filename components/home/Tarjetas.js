import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

// Tarjetas ilustradas (Servicios y Cómo trabajamos): imagen 4:3 siempre completa, entrada al hacer scroll,
// inclinación con el ratón y, si la tarjeta tiene lista, un botón que intercambia texto y lista.
function Tarjeta({ num, titulo, texto, imagen, alt, items }) {
  const [abierta, setAbierta] = useState(false);
  const ref = useRef(null);

  // Todo va por data-* y variables CSS: así React no lo pisa al volver a pintar.
  useEffect(() => {
    const a = ref.current;
    if (!a || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const ver = new IntersectionObserver(([e]) => { if (e.isIntersecting) { delete a.dataset.oculta; ver.disconnect(); } }, { threshold: 0.1 });
    a.dataset.oculta = '';
    ver.observe(a);
    const mover = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = a.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      a.dataset.encima = '';
      a.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
      a.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
      a.style.setProperty('--mx', `${x * 100}%`);
      a.style.setProperty('--my', `${y * 100}%`);
    };
    const salir = () => { delete a.dataset.encima; a.style.setProperty('--rx', '0deg'); a.style.setProperty('--ry', '0deg'); };
    a.addEventListener('pointermove', mover);
    a.addEventListener('pointerleave', salir);
    return () => { ver.disconnect(); delete a.dataset.oculta; a.removeEventListener('pointermove', mover); a.removeEventListener('pointerleave', salir); };
  }, []);

  return (
    <article ref={ref} className={abierta ? 'abierta' : undefined}>
      <figure><Image src={imagen} alt={alt} width={1152} height={864} sizes="(max-width: 980px) 100vw, 33vw" /></figure>
      <div className="cuerpo">
        <span className="num">{num}</span>
        <h3>{titulo}</h3>
        <div className="detalle">
          <p>{texto}</p>
          {items && <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul>}
        </div>
        {/* sin lista, el botón solo existe en celular: allí el texto va plegado */}
        <button type="button" className={items ? undefined : 'solo-movil'} aria-expanded={abierta} onClick={() => setAbierta((v) => !v)}>
          {abierta ? 'Volver' : items ? 'Ver qué incluye' : 'Ver detalle'}
        </button>
      </div>

      <style jsx>{`
        article { --rx: 0deg; --ry: 0deg; --mx: 50%; --my: 50%; position: relative; display: flex; flex-direction: column; min-width: 0; border-radius: 1.25rem; background: var(--c-azul); color: var(--c-claro); overflow: hidden;
          box-shadow: 0 2rem 3rem -1.5rem rgba(5,17,30,0.45); transform: rotateX(var(--rx)) rotateY(var(--ry));
          transition: transform 0.35s cubic-bezier(0.2,0.7,0.3,1), box-shadow 0.35s, opacity 0.6s, translate 0.6s; }
        article:global([data-oculta]) { opacity: 0; translate: 0 2rem; }
        article:global([data-encima]) { box-shadow: 0 3rem 4rem -1.5rem rgba(11,95,117,0.6); }
        article::after { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; border: 1px solid rgba(4,235,255,0.25);
          background: radial-gradient(22rem circle at var(--mx) var(--my), rgba(4,235,255,0.14), transparent 55%); opacity: 0; transition: opacity 0.35s; }
        article:global([data-encima])::after { opacity: 1; }
        figure { margin: 0; aspect-ratio: 4 / 3; flex: none; }
        figure :global(img) { display: block; width: 100%; height: 100%; object-fit: contain; }
        .cuerpo { flex: 1; display: flex; flex-direction: column; padding: 0.9em 1.25em 1.1em; }
        .num { font-size: 0.75em; letter-spacing: 0.2em; color: var(--c-cian); font-weight: 700; }
        h3 { font-size: 1.1em; line-height: 1.3; min-height: 2.6em; margin: 0.2em 0 0.5em; text-wrap: balance; }
        /* texto y lista comparten celda: al abrir se intercambian sin tapar la imagen ni mover nada */
        .detalle { display: grid; margin-bottom: 0.8em; }
        .detalle > * { grid-area: 1 / 1; margin: 0; font-size: 0.9em; color: var(--c-claro-2); transition: opacity 0.2s, visibility 0.2s; text-wrap: pretty; }
        ul { list-style: none; padding: 0; }
        li { display: flex; gap: 0.6em; margin-bottom: 0.35em; }
        li::before { content: '✓'; color: var(--c-cian); font-weight: 700; }
        ul, .abierta p { opacity: 0; visibility: hidden; }
        .abierta ul { opacity: 1; visibility: visible; }
        button { margin-top: auto; min-height: max(44px, 2.8em); width: 100%; border-radius: 999px; border: 1px solid #2a5a7a; background: var(--c-azul-2); color: var(--c-cian); font-family: inherit; font-size: 0.875em; font-weight: 600; cursor: pointer; }
        button:active { scale: 0.97; }
        button:focus-visible { outline: 3px solid var(--c-cian); outline-offset: 2px; }
        /* celular acostado: imagen y texto lado a lado para que la tarjeta quepa */
        @media (orientation: landscape) and (max-height: 599px) {
          article { flex-direction: row; }
          figure { width: 50%; align-self: center; }
        }
        @media (min-width: 981px) and (min-aspect-ratio: 1/1) and (min-height: 600px) { .cuerpo { padding: 0.7em 1.2em 0.9em; } }
        .solo-movil { display: none; }
        /* celular: tarjeta compacta, con imagen 4:3 completa y el detalle tras el botón */
        @media (max-width: 639px) and (orientation: portrait) {
          .solo-movil { display: block; }
          .cuerpo { padding: 0.75em 1em 0.9em; }
          h3 { min-height: 0; margin-bottom: 0.6em; }
          .detalle { display: none; }
          .abierta .detalle { display: block; }
          .abierta p { opacity: 1; visibility: visible; margin-bottom: 0.6em; }
          .detalle > ul { display: block; }
        }
        @media (prefers-reduced-motion: reduce) { article, article::after, .detalle > * { transition: none; } button:active { scale: none; } }
      `}</style>
    </article>
  );
}

export default function Tarjetas({ id, etiqueta, titulo, intro, oscuro, tarjetas, cta }) {
  return (
    <section id={id} className={[intro && 'con-intro', oscuro && 'oscuro'].filter(Boolean).join(' ') || undefined} style={{ '--n': tarjetas.length }}>
      <header>
        <span>{etiqueta}</span>
        <h2>{titulo}</h2>
        {intro && <p>{intro}</p>}
      </header>
      <div className="rejilla">
        {tarjetas.map((t) => <Tarjeta key={t.num} {...t} />)}
      </div>
      {cta && <Link href={cta.href}>{cta.texto}</Link>}

      <style jsx>{`
        /* celular y pantallas verticales: una tarjeta debajo de otra */
        section { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.5rem; padding: 3rem 1rem; background: var(--c-fondo); color: var(--c-texto); line-height: 1.5; scroll-margin-top: var(--alto-hd, 72px) !important; }
        header { text-align: center; max-width: 44rem; }
        span { font-size: var(--t-etiqueta); line-height: 1.3; letter-spacing: 0.08em; text-transform: uppercase; color: var(--c-teal); font-weight: 700; }
        h2 { font-size: var(--t-titulo); line-height: 1.2; margin: 0.35em 0 0; font-weight: 600; text-wrap: balance; }
        header p { margin: 0.6em 0 0; font-size: 0.95em; text-wrap: pretty; }
        .oscuro { background: var(--c-azul-2); color: var(--c-claro); }
        .oscuro span { color: var(--c-cian); }
        .rejilla { display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: 1fr; gap: 1.25rem; width: 100%; max-width: 32rem; perspective: 1400px; }
        section > :global(a) { display: inline-flex; align-items: center; min-height: 44px; padding: 0 2em; border-radius: 999px; background: var(--c-azul); color: var(--c-claro); font-weight: 600; text-decoration: none; }
        section > :global(a:hover) { background: var(--c-teal); color: var(--c-claro); }
        section > :global(a:focus-visible) { outline: 3px solid var(--c-teal); outline-offset: 3px; }
        @media (max-width: 639px) {
          section { gap: 1rem; padding-block: 2.5rem; }
          .rejilla { grid-auto-rows: auto; gap: 1rem; }
          header p { font-size: 0.9em; }
        }
        @media (orientation: landscape) and (max-height: 599px) { .rejilla { max-width: 48rem; } }
        /* computadora: exactamente una pantalla bajo la cabecera; todo sale de --w (ancho de tarjeta) */
        @media (min-width: 981px) and (min-aspect-ratio: 1/1) and (min-height: 600px) {
          section { --alto: calc(100svh - var(--alto-hd, 72px)); --w: min(100vw / (var(--n) * 1.1), var(--alto) / 1.95); min-height: var(--alto); font-size: max(14px, var(--w) / 27); justify-content: space-evenly; gap: 0; padding: 0; }
          header { max-width: none; }
          header p { max-width: 62em; margin-inline: auto; }
          .con-intro { --w: min(100vw / (var(--n) * 1.1), var(--alto) / 2.3); }
          .rejilla { grid-template-columns: repeat(var(--n), var(--w)); gap: calc(var(--w) * 0.06); width: auto; max-width: none; }
        }
        @media (min-width: 981px) and (min-aspect-ratio: 1/1) and (min-height: 600px) and (max-height: 700px) { section { --w: min(100vw / (var(--n) * 1.1), var(--alto) / 2); } .con-intro { --w: min(100vw / (var(--n) * 1.1), var(--alto) / 2.3); } }
      `}</style>
    </section>
  );
}
