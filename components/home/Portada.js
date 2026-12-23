import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import redNeuronal from './portada/redNeuronal';
import robotVivo from './portada/robotVivo';

const TRUST = ['Más de 5 años de experiencia', 'Empresa constituida en Ecuador', 'Alineados a la LOPDP'];

export default function Portada() {
  const stage = useRef(null);
  const red = useRef(null);
  const robot = useRef(null);
  const cubo = useRef(null);
  const texto = useRef(null);

  useEffect(() => {
    const limpiarRobot = robotVivo(stage.current, robot.current);
    const limpiarRed = redNeuronal(stage.current, red.current, cubo.current, texto.current);
    return () => { limpiarRobot(); limpiarRed(); };
  }, []);

  return (
    <header className="hero" id="top">
      <div className="marco">
        <div className="stage" ref={stage}>
          <Image
            src="/empresa/hero-cyborg-cube-v1.jpg"
            alt="Androide humanoide junto al símbolo del cubo Ethos IA, sobre un fondo de red digital — investigación en inteligencia artificial responsable"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1180px) 180vw, 150vw"
            className="hero-foto"
          />
          <canvas className="robot" ref={robot} aria-hidden="true" />
          {/* la red y el cubo 3D se pintan en un solo lienzo; .cubo solo marca su sitio */}
          <canvas className="red" ref={red} aria-hidden="true" />
          <div className="cubo" ref={cubo} aria-hidden="true" />
        </div>
      </div>
      <div className="scrim" />
      <div className="txt" ref={texto}>
        <span className="eyebrow">IA ÉTICA · AUTOMATIZACIÓN SEGURA · AUDITORÍA DE IA</span>
        <h1>Inteligencia artificial ética y segura para que tu empresa crezca con confianza.</h1>
        <p>
          Acompañamos a pequeñas y medianas empresas en la adopción de inteligencia artificial:
          automatizamos sus procesos con seguridad desde el diseño y auditamos cada implementación
          para cerrar las brechas que los ciberdelincuentes podrían explotar.
        </p>
        <div className="acciones">
          <a className="btn primary" href="#contacto">Agendar un diagnóstico</a>
          <a className="btn ghost" href="#servicios">Conocer los servicios</a>
          <Link className="btn eng" href="/plataforma">Ver Ethos Ingeniería <span className="arr" aria-hidden="true">→</span></Link>
        </div>
        <ul>
          {TRUST.map((t) => (
            <li key={t}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#04ebff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.2 4.2L19 7" /></svg>
              {t}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        /* --u vale 16px hasta 1440 y crece con la pantalla en monitores grandes. */
        .hero { --u: clamp(1rem, min(1.111vw, 2vh), 2.75rem); position: relative; display: flex; align-items: center; overflow: hidden; min-height: 100vh; min-height: 100svh; padding-top: var(--alto-hd, 72px); box-sizing: border-box; background: linear-gradient(#0e1b2c, #101d2e 40%, #0d1929 55%, #0e121e 72%, #0d111c); }
        /* la foto ocupa el alto completo (nunca recorta al robot) y se ancla a la derecha */
        .stage { position: absolute; top: 0; right: 0; height: 100%; aspect-ratio: 1584 / 672; }
        canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
        .red { z-index: 3; }
        .robot { z-index: 2; }
        .stage :global(.hero-foto) { pointer-events: none; -webkit-mask: linear-gradient(90deg, transparent, #000 6%); mask: linear-gradient(90deg, transparent, #000 6%); }
        .scrim { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(to right, rgba(5,17,30,0.7) 0%, rgba(5,17,30,0.45) 55%, rgba(5,17,30,0) 100%), radial-gradient(circle at 20% 75%, rgba(4,235,255,0.12), transparent 34%), radial-gradient(circle at 6% 12%, rgba(15,88,118,0.1), transparent 24%); }
        /* sitio del cubo en % de la foto 1584x672 (redNeuronal lo ajusta) */
        .cubo { position: absolute; left: 50.79%; top: 31.99%; width: 13.07%; aspect-ratio: 321 / 372; pointer-events: none; }

        .txt { position: relative; z-index: 4; box-sizing: border-box; padding: calc(var(--u) * 2.5) calc(var(--u) * 3); max-width: calc(var(--u) * 46); color: #eaf2f8; }
        .eyebrow { display: block; font-size: calc(var(--u) * 0.75); letter-spacing: 0.18em; font-weight: 400; color: #04ebff; }
        h1 { font-family: var(--font-brand), sans-serif; font-size: clamp(calc(var(--u) * 2.1), 3.8vw, calc(var(--u) * 3.2)); line-height: 1.12; font-weight: 600; margin: var(--u) 0 0; text-wrap: balance; letter-spacing: -0.02em; }
        p { font-size: var(--u); line-height: 1.7; color: #d3dde8; margin: calc(var(--u) * 1.375) 0 0; max-width: 52ch; }
        .acciones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--u); max-width: calc(var(--u) * 32); margin-top: calc(var(--u) * 2.375); }
        .acciones :global(.btn) { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0.8em 1.6em; border: 1px solid transparent; border-radius: 999px; font-weight: 700; font-size: calc(var(--u) * 0.875); text-align: center; text-decoration: none; transition: transform 0.2s ease, box-shadow 0.2s ease, color 0.2s ease, border-color 0.2s ease; }
        .acciones :global(.btn:hover) { transform: translateY(-2px); }
        .primary { background: linear-gradient(135deg, #7df3ff, #04ebff); color: #04141e; box-shadow: 0 18px 32px rgba(4,235,255,0.18); }
        .primary:hover { color: #04141e; }
        .acciones .ghost { border-color: rgba(234,242,248,0.35); color: #eaf2f8; background: rgba(255,255,255,0.015); }
        .acciones .ghost:hover { border-color: #04ebff; color: #04ebff; }
        .acciones :global(.eng) { grid-column: 1 / -1; color: #eaf2f8; background: linear-gradient(#08182a, #08182a) padding-box, linear-gradient(135deg, #04ebff, #7aa7ff) border-box; }
        .acciones :global(.eng:hover) { color: #04ebff; box-shadow: 0 14px 30px rgba(4,235,255,0.18); }
        .arr { display: inline-block; transition: transform 0.25s ease; }
        .acciones :global(.eng:hover) .arr { transform: translateX(4px); }
        ul { list-style: none; padding: 0; margin: calc(var(--u) * 2.25) 0 0; display: flex; flex-wrap: wrap; gap: 12px 26px; }
        li { display: flex; align-items: center; gap: 8px; font-size: calc(var(--u) * 0.8125); color: #c3d2de; }

        /* pantallas angostas o verticales: la foto va debajo del texto, con robot y cubo enteros */
        @media (max-width: 1180px), (max-aspect-ratio: 5/4) {
          .hero { flex-direction: column; align-items: stretch; min-height: 0; }
          .txt { order: 1; }
          .marco { order: 2; position: relative; width: 100%; max-width: 60rem; margin-inline: auto; aspect-ratio: 884 / 672; overflow: hidden; -webkit-mask: linear-gradient(transparent, #000 8%); mask: linear-gradient(transparent, #000 8%); }
          .stage { width: 179.19%; height: auto; }
          .scrim { display: none; }
          .stage :global(.hero-foto) { -webkit-mask: linear-gradient(90deg, transparent 64%, #000 70%); mask: linear-gradient(90deg, transparent 64%, #000 70%); }
        }
        @media (min-width: 1181px) and (min-aspect-ratio: 5/4) {
          .marco { display: contents; }
          /* la columna de texto termina donde empieza el cubo */
          .hero { --col: min(calc(var(--u) * 46), 46vw); }
          .txt { width: var(--col); max-width: none; padding-right: var(--u); }
          .stage { top: var(--alto-hd, 72px); height: calc(100% - var(--alto-hd, 72px)); }
          .stage :global(.hero-foto) { -webkit-mask: linear-gradient(90deg, transparent 64%, #000 70%), linear-gradient(transparent, #000 6%); -webkit-mask-composite: source-in; mask: linear-gradient(90deg, transparent 64%, #000 70%), linear-gradient(transparent, #000 6%); mask-composite: intersect; }
          p { max-width: 48ch; }
          .scrim { right: auto; width: var(--col); }
        }
        /* portátiles bajos (p. ej. 1366x650): toda la portada cabe en una pantalla */
        @media (min-width: 1181px) and (min-aspect-ratio: 5/4) and (max-height: 760px) {
          .txt { padding-top: 0.75rem; padding-bottom: 0.75rem; }
          h1 { font-size: min(3.8vw, 6vh); margin-top: 0.5rem; }
          p { margin-top: 0.75rem; line-height: 1.55; }
          .acciones { margin-top: 1rem; gap: 0.6rem; }
          ul { margin-top: 0.9rem; }
        }
        @media (max-width: 900px) { .txt { padding: 2.5rem 1.5rem 1rem; } }
        @media (max-width: 560px) { .txt { padding: 2rem 1.125rem 0.5rem; } .acciones { grid-template-columns: minmax(0, 1fr); } }
        /* celular: todo el bloque inicial cabe en la primera pantalla; el giro toma el alto que sobra */
        @media (max-width: 639px) and (orientation: portrait) {
          .hero { min-height: 100vh; min-height: 100svh; padding-bottom: 12px; }
          .txt { display: contents; }
          .eyebrow, h1, p, ul, .acciones { margin-inline: 1rem; }
          .eyebrow { order: 1; margin-top: 8px; font-size: 12px; letter-spacing: 0.06em; line-height: 1.4; }
          h1 { order: 2; font-size: clamp(1.35rem, 6.2vw, 1.75rem); line-height: 1.15; margin-top: 6px; }
          .marco { order: 3; flex: 1 0 128px; width: 100%; aspect-ratio: auto; }
          .stage { width: auto; height: 100%; }
          p { order: 4; margin-top: 4px; font-size: clamp(0.78rem, 3.45vw, 0.95rem); line-height: 1.45; }
          .acciones { order: 5; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; max-width: none; margin-top: 10px; }
          .acciones :global(.btn) { box-sizing: border-box; padding: 6px 10px; font-size: 12.5px; line-height: 1.25; }
          .acciones .btn.primary { grid-column: 1 / -1; }
          .acciones :global(.eng) { grid-column: auto; }
          ul { order: 6; margin-top: 10px; gap: 4px 14px; }
          li { font-size: 12px; gap: 6px; }
        }
        @media (prefers-reduced-motion: reduce) { .acciones :global(.btn), .arr { transition: none; } }
      `}</style>
    </header>
  );
}
