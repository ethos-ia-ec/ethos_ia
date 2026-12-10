import Header from '../../components/home/Header';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Reveal from '../../components/Reveal';
import Seo from '../../components/Seo';
import { migas, personaKaren } from '../../lib/seo';

const AREAS = [
  { n: '01', t: 'Cumplimiento normativo', d: 'Vela por que Ethos IA opere conforme a la normativa societaria, tributaria y de protección de datos aplicable en Ecuador.' },
  { n: '02', t: 'Gobernanza societaria', d: 'Acompaña la estructura de gobierno de ETHOSLAB S.A.S.: socios, órganos de dirección, actas y obligaciones ante la Superintendencia de Compañías.' },
  { n: '03', t: 'Estructuración financiera', d: 'Aporta el análisis económico a los costos, la fijación de precios y la sostenibilidad financiera de los servicios de la empresa.' },
];

const VALORES = [
  { t: 'Ética innegociable', d: 'Las decisiones de la empresa se evalúan primero por su integridad y después por su rentabilidad.' },
  { t: 'Perseverancia rural', d: 'Una disciplina aprendida en el campo: el esfuerzo sostenido es la única moneda que no se devalúa.' },
  { t: 'Lucha constante', d: 'La superación académica y profesional como herramienta colectiva, no solo individual.' },
];

const TRAYECTORIA = [
  { marca: 'Origen', lugar: 'Palenque, provincia de Los Ríos', dato: 'Hija de agricultores. Creció leyendo la economía en los ciclos de la siembra y en el esfuerzo diario del campo.' },
  { marca: 'UNEMI', lugar: 'Economía · Universidad Estatal de Milagro', dato: 'Economista en formación: culminó dos semestres, con el primer lugar de su carrera en el primero, y se prepara para iniciar el tercero. Su proyección es el análisis de datos para cerrar brechas en los sectores rurales del país.' },
  { marca: '2026', lugar: 'Cofundadora · ETHOSLAB S.A.S. (Ethos IA)', dato: 'Aporta la mirada económica, normativa y financiera a una empresa de inteligencia artificial ética para pequeñas y medianas empresas.' },
];

const SECCIONES = [
  { id: 'origen', etiqueta: 'Origen' },
  { id: 'rol', etiqueta: 'Rol en Ethos IA' },
  { id: 'valores', etiqueta: 'Valores' },
  { id: 'trayectoria', etiqueta: 'Trayectoria' },
];

export default function PerfilKaren() {
  const [seccion, setSeccion] = useState<string>('origen');

  // Resalta en la barra la sección visible.
  useEffect(() => {
    const els = SECCIONES.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entradas) => { const v = entradas.find((e) => e.isIntersecting); if (v) setSeccion(v.target.id); },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <div className="p" id="contenido-principal">
      <Seo
        titulo="Karen Herrera — Cofundadora de Ethos IA"
        descripcion="Perfil de Karen Dayanna Herrera Ruiz: cofundadora de ETHOSLAB S.A.S. (Ethos IA), economista en formación (UNEMI). Cumplimiento normativo, gobernanza societaria y estructuración financiera."
        ruta="/equipo/karen-herrera"
        tipo="profile"
        jsonld={[migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Equipo', ruta: '/equipo' }, { nombre: 'Karen Herrera', ruta: '/equipo/karen-herrera' }]), personaKaren()]}
      />

      <Header />

      <header className="hero">
        <div className="brillo" aria-hidden="true" />
        <div className="foto">
          <Image src="/empresa/karen-herrera-avatar.png" alt="Karen Dayanna Herrera Ruiz" width={200} height={267} priority />
        </div>
        <div className="txt">
          <span className="eyebrow">COFUNDADORA</span>
          <h1>Karen Dayanna Herrera Ruiz</h1>
          <p className="sub">Raíces en la tierra, visión en el futuro</p>
          <p className="lead">
            Cofundadora de ETHOSLAB S.A.S. (Ethos IA). Nació en Palenque, Los Ríos, hija de agricultores, y es economista en formación en la
            Universidad Estatal de Milagro. Lleva a la empresa la convicción de que la economía se construye con ética, esfuerzo
            sostenido y compromiso con quienes labran el futuro del país.
          </p>
          <div className="enlaces">
            <a href="https://pagina-web-eco-karen-herrera.vercel.app/" target="_blank" rel="noopener noreferrer">Sitio personal</a>
            <a href="https://www.linkedin.com/in/dayanna-herrera-3a912b38a" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href="https://facebook.com/profile.php?id=61588392219336" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://youtube.com/@eco_karen_herrera" target="_blank" rel="noopener noreferrer">YouTube</a>
            <a href="https://github.com/eco-karen-herrera-ruiz" target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link href="/#contacto">Contactar a Ethos IA</Link>
            <Link href="/equipo">Ver todo el equipo</Link>
          </div>
        </div>
      </header>

      <div className="sticky">
        <ul>
          {SECCIONES.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className={seccion === s.id ? 'on' : ''} aria-current={seccion === s.id ? 'true' : undefined}>{s.etiqueta}</a></li>
          ))}
        </ul>
      </div>

      <main className="cuerpo">
        <section id="origen" aria-labelledby="h-origen">
          <Reveal>
            <h2 id="h-origen">Origen</h2>
            <blockquote className="cita">
              «Estudiar economía no es para mí un ejercicio solo teórico; es el compromiso de transformar la realidad de quienes, como mi familia, labran el futuro de Ecuador desde la ruralidad.»
            </blockquote>
            <p className="intro">
              En Palenque la economía no se lee en gráficos de bolsa, sino en los ciclos de la siembra y en el esfuerzo diario de la agricultura.
              Sus padres le heredaron el activo más valioso: valores éticos y morales firmes. De esa raíz nace su manera de trabajar:
              la superación académica como herramienta de lucha colectiva, y el análisis cuantitativo al servicio de los sectores que
              más lo necesitan.
            </p>
          </Reveal>
        </section>

        <section id="rol" aria-labelledby="h-rol">
          <Reveal>
            <h2 id="h-rol">Rol en Ethos IA</h2>
            <p className="intro">Su formación en Economía se aplica a tres frentes de la empresa.</p>
            <div className="rejilla">
              {AREAS.map((a) => (
                <article key={a.t} className="card">
                  <span className="num">{a.n}</span>
                  <h3>{a.t}</h3>
                  <p>{a.d}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="valores" aria-labelledby="h-valores">
          <Reveal>
            <h2 id="h-valores">Valores que guían su trabajo</h2>
            <div className="rejilla">
              {VALORES.map((v) => (
                <article key={v.t} className="card mini">
                  <h3>{v.t}</h3>
                  <p>{v.d}</p>
                </article>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="trayectoria" aria-labelledby="h-tray">
          <Reveal>
            <h2 id="h-tray">Trayectoria</h2>
            <ol className="linea">
              {TRAYECTORIA.map((e) => (
                <li key={e.marca}>
                  <span className="marca">{e.marca}</span>
                  <div><strong>{e.lugar}</strong><em>{e.dato}</em></div>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      </main>

      <footer className="foot">
        <span>Ethos IA es una marca de ETHOSLAB S.A.S. — Cuenca, Azuay, Ecuador</span>
        <span>© 2026 ETHOSLAB S.A.S.</span>
      </footer>

      <style jsx>{`
        .p { min-height: 100vh; background: #eaf2f8; color: #05111e; font-family: var(--font-brand), -apple-system, sans-serif; scroll-behavior: smooth; }
        .hero { position: relative; overflow: hidden; background: #0a0f1a; color: #eef3f6; padding: 128px 48px 72px; display: grid; grid-template-columns: 200px 1fr; gap: 40px; align-items: center; }
        .brillo { position: absolute; width: 520px; height: 520px; right: -140px; top: -220px; background: radial-gradient(circle, rgba(232,178,58,0.26), transparent 65%); animation: flota 9s ease-in-out infinite; }
        @keyframes flota { 50% { transform: translate(-40px, 30px) scale(1.08); } }
        .foto { position: relative; width: 200px; height: 200px; border-radius: 50%; overflow: hidden; border: 3px solid #e8b23a; box-shadow: 0 0 0 8px rgba(232,178,58,0.12), 0 0 60px rgba(232,178,58,0.25); }
        .foto :global(img) { width: 100%; height: 100%; object-fit: cover; object-position: top; }
        .txt { position: relative; }
        .eyebrow { font-size: 12px; letter-spacing: 0.18em; color: #e8b23a; }
        h1 { font-family: Georgia, 'Times New Roman', serif; font-size: clamp(1.8rem, 3.6vw, 2.8rem); margin: 10px 0 4px; line-height: 1.15; }
        .sub { color: #2fd8c9; margin: 0 0 14px; font-size: 15px; font-style: italic; }
        .lead { color: #cfdce3; line-height: 1.7; max-width: 64ch; margin: 0 0 20px; }
        .enlaces { display: flex; gap: 10px; flex-wrap: wrap; }
        .enlaces :global(a), .enlaces a { padding: 9px 16px; border: 1px solid rgba(238,243,246,0.25); border-radius: 999px; color: #eef3f6; font-size: 13px; transition: all 0.2s ease; }
        .enlaces :global(a:hover), .enlaces a:hover { border-color: #e8b23a; color: #e8b23a; transform: translateY(-2px); }

        .sticky { position: sticky; top: 0; z-index: 30; background: rgba(234,242,248,0.92); backdrop-filter: blur(10px); border-bottom: 1px solid rgba(5,17,30,0.08); }
        .sticky ul { list-style: none; margin: 0 auto; padding: 0 24px; max-width: 960px; display: flex; gap: 6px; overflow-x: auto; }
        .sticky a { display: block; padding: 14px 14px; font-size: 13.5px; font-weight: 600; color: #526373; border-bottom: 3px solid transparent; white-space: nowrap; }
        .sticky a:hover { color: #05111e; }
        .sticky a.on { color: #05111e; border-bottom-color: #e8b23a; }
        .sticky a:focus-visible { outline: 2px solid #e8b23a; outline-offset: 2px; }

        .cuerpo { max-width: 960px; margin: 0 auto; padding: 0 24px 72px; }
        section { padding-top: 56px; scroll-margin-top: 56px; }
        h2 { font-size: 1.5rem; margin: 0 0 14px; }
        .intro { color: #33414d; line-height: 1.75; margin: 0 0 16px; max-width: 70ch; }
        .cita { font-family: Georgia, serif; font-style: italic; font-size: clamp(18px, 2.2vw, 24px); line-height: 1.5; color: #05111e; border-left: 4px solid #e8b23a; margin: 0 0 22px; padding: 4px 0 4px 20px; max-width: 62ch; }

        .rejilla { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 16px; }
        .card { position: relative; background: #fff; border-radius: 16px; border: 1px solid rgba(5,17,30,0.08); padding: 22px; box-shadow: 0 10px 28px rgba(5,17,30,0.05); transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease; }
        .card:hover { transform: translateY(-6px); box-shadow: 0 24px 48px rgba(5,17,30,0.12); border-color: #e8b23a; }
        .num { position: absolute; right: 16px; top: 8px; font-size: 2.6rem; font-weight: 800; color: rgba(232,178,58,0.3); }
        .card h3 { font-size: 16px; margin: 0 0 8px; padding-right: 40px; }
        .card p { font-size: 14px; color: #33414d; line-height: 1.65; margin: 0; }
        .mini h3 { padding-right: 0; }

        .linea { list-style: none; padding: 0 0 0 28px; margin: 0; border-left: 2px solid #e8b23a; display: flex; flex-direction: column; gap: 22px; }
        .linea li { position: relative; display: flex; gap: 16px; align-items: flex-start; }
        .linea li::before { content: ''; position: absolute; left: -37px; top: 6px; width: 14px; height: 14px; border-radius: 50%; background: #e8b23a; box-shadow: 0 0 0 5px rgba(232,178,58,0.25); }
        .marca { flex-shrink: 0; min-width: 78px; text-align: center; font-weight: 800; font-size: 13px; color: #e8b23a; background: #0a0f1a; padding: 6px 10px; border-radius: 8px; }
        .linea strong { display: block; font-size: 15px; }
        .linea em { display: block; color: #526373; font-style: normal; font-size: 13.5px; line-height: 1.6; margin-top: 2px; }

        .foot { background: #030a12; color: #93aabb; padding: 28px 48px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; font-size: 12px; }
        @media (max-width: 760px) {
          .foot { padding-left: 18px; padding-right: 18px; }
          .hero { grid-template-columns: 1fr; padding: 104px 20px 64px; text-align: center; justify-items: center; }
          .enlaces { justify-content: center; }
          .cuerpo { padding: 0 16px 56px; }
        }
        @media (prefers-reduced-motion: reduce) { .brillo { animation: none; } .card, .enlaces a { transition: none; } .p { scroll-behavior: auto; } }
      `}</style>
    </div>
  );
}
