import Image from 'next/image';
import { useEffect, useLayoutEffect, useState } from 'react';
import Header from '../../components/home/Header';
import Reveal from '../../components/Reveal';
import Seo from '../../components/Seo';
import CintaUniversidades from '../../components/academico/CintaUniversidades';
import GloboConocimiento from '../../components/academico/GloboConocimiento';
import PieAcademico from '../../components/academico/PieAcademico';
import Expedientes from '../../components/practicas/Expedientes';
import Trabajos from '../../components/practicas/Trabajos';
import Procedimiento from '../../components/practicas/Procedimiento';
import Remediales, { CIERRE } from '../../components/practicas/Remediales';
import Postulacion from '../../components/practicas/Postulacion';
import Visor, { type Abierto } from '../../components/practicas/Visor';
import { Canales, Redes, WHATSAPP_PRACTICAS } from '../../components/practicas/Contacto';
import { ALUMNOS, DOCUMENTOS } from '../../components/practicas/datos';
import { migas } from '../../lib/seo';

const PALABRAS = [
  'Soporte técnico', 'Certificados', 'Redes', 'Ciberseguridad', 'Software', 'Prácticas preprofesionales',
  'Inteligencia artificial', 'Mesa de ayuda', 'Desarrollo web', 'Bases de datos', 'Servidores', 'Calidad de software',
  'Análisis forense', 'Automatización', 'Talento humano', 'Trabajo social', 'UNEMI', 'Cronograma', 'Tutor profesional', 'Informe final',
];

const HORAS = ALUMNOS.reduce((s, a) => s + a.horas, 0);
const CIFRAS = [
  { valor: HORAS.toLocaleString('es-EC'), etiqueta: 'horas de práctica documentadas' },
  { valor: String(ALUMNOS.reduce((n, a) => n + Object.keys(a.documentos).length, 0)), etiqueta: 'documentos que puede revisar' },
  { valor: String(DOCUMENTOS.length), etiqueta: 'etapas con respaldo documental' },
];
export default function Practicas() {
  const [abierto, setAbierto] = useState<Abierto>(null);
  const [remediales, setRemediales] = useState(true);
  useEffect(() => { setRemediales(Date.now() < CIERRE); }, []);

  // En monitores grandes toda la página es la de 1440 ampliada (solo en /practicas; se deshace al salir).
  useLayoutEffect(() => {
    const raiz = document.documentElement;
    const escalar = () => {
      const z = window.innerWidth >= 1800 ? Math.max(1, Math.min(window.innerWidth / 1440, window.innerHeight / 720)) : 1;
      raiz.style.zoom = z > 1 ? String(z) : '';
      raiz.classList.toggle('escalado', z > 1);
      raiz.style.setProperty('--z', String(z));
      raiz.style.setProperty('--ancho-ef', `${raiz.clientWidth / z}px`);
    };
    escalar();
    window.addEventListener('resize', escalar);
    return () => {
      window.removeEventListener('resize', escalar);
      raiz.style.zoom = '';
      raiz.classList.remove('escalado');
      raiz.style.removeProperty('--z');
      raiz.style.removeProperty('--ancho-ef');
    };
  }, []);

  return (
    <div className="app">
      <Seo
        titulo="Prácticas preprofesionales — Ethos IA"
        descripcion="Prácticas preprofesionales en ETHOSLAB S.A.S. (Ethos IA) para estudiantes de la UNEMI y de otras universidades: proceso, áreas y evidencias de las prácticas realizadas."
        ruta="/practicas"
        jsonld={[migas([{ nombre: 'Inicio', ruta: '/' }, { nombre: 'Prácticas preprofesionales', ruta: '/practicas' }])]}
      />
      <Header />

      <main id="contenido-principal">
        <section className="hero" aria-labelledby="t-hero">
          <div className="ancho">
            <div className="texto">
              <span className="eyebrow"><i />ETHOS IA · FORMACIÓN EN LA EMPRESA</span>
              <h1 id="t-hero">Prácticas <span>Preprofesionales</span></h1>
              <p className="sub">
                Realice sus prácticas en proyectos de tecnología y gestión, con tutor profesional, cronograma aprobado y
                documentos que respaldan cada etapa.
              </p>
              <p className="unemi">
                <Image src="/academico/aliados-borrador/unemi-actual.png" alt="" width={64} height={64} />
                <span>
                  <strong className="anios">Más de 5 años de experiencia formando practicantes</strong>
                  Ya hemos recibido estudiantes de la <strong>Universidad Estatal de Milagro</strong>.{' '}
                  <a href="#evidencias">Revise la evidencia antes de postular</a>.
                </span>
              </p>
              <div className="acciones">
                {remediales
                  ? <a className="btn primario" href="#remediales">Remediales 2027: hasta el 10 de enero</a>
                  : <a className="btn primario" href="#postule">Quiero postular</a>}
                <a className="btn" href="#procedimiento">Conocer el procedimiento</a>
              </div>
            </div>
            <div className="globo" aria-hidden="true"><GloboConocimiento palabras={PALABRAS} etiquetasDentro pulsos /></div>
          </div>
        </section>

        <Remediales />

        <section className="stats" aria-label="Prácticas en cifras">
          <ul className="ancho cifras">
            {CIFRAS.map((c, i) => (
              <li key={c.etiqueta}>
                <Reveal delay={i * 90} className="cifra"><strong>{c.valor}</strong><span>{c.etiqueta}</span></Reveal>
              </li>
            ))}
          </ul>
        </section>

        <section className="oscuro" id="procedimiento" aria-labelledby="t-proceso">
          <div className="ancho angosto">
            <h2 id="t-proceso">Un proceso claro, <em>respaldado paso a paso</em></h2>
            <p className="intro">Cada práctica sigue cuatro etapas, desde el registro en el Sistema de Gestión Académica de la Universidad Estatal de Milagro (SGA UNEMI) hasta la certificación final. Cada etapa deja un documento verificable.</p>
            <Procedimiento abrir={(clave) => setAbierto({ alumno: ALUMNOS[0], clave })} />
          </div>
        </section>

        <section className="glow" id="evidencias" aria-labelledby="t-evi">
          <h2 id="t-evi">Expedientes de <em>prácticas realizadas</em></h2>
          <p className="intro">La identidad de cada practicante está protegida. Gire el carrusel y abra cualquier expediente.</p>
          <Expedientes abrir={(alumno) => setAbierto({ alumno })} pausado={!!abierto} />
        </section>

        <section className="oscuro" id="trabajos" aria-labelledby="t-trab">
          <h2 id="t-trab">Lo que <em>construyeron</em></h2>
          <p className="intro">Laboratorios técnicos en Docker y documentos elaborados durante las prácticas.</p>
          <Trabajos abrir={(trabajo) => setAbierto({ trabajo })} />
        </section>

        <section className="oscuro" id="postule" aria-labelledby="t-postule">
          <div className="ancho angosto">
            <h2 id="t-postule">Postule a sus <em>prácticas</em></h2>
            <p className="intro">Descargue el formato, complételo y envíelo por correo. Su perfil se considera según su carrera y la asignatura o itinerario de prácticas en que está matriculado.</p>
            <Postulacion />
          </div>
        </section>

        <CintaUniversidades
          etiqueta="Convocatoria abierta"
          titulo={<>Convocatoria abierta a <em>universidades del Ecuador</em></>}
          texto="Si su universidad exige prácticas preprofesionales, escríbanos para iniciar la vinculación."
        />

        <section className="glow" id="contacto" aria-labelledby="t-cta">
          <div className="ancho">
            <h2 id="t-cta">Haga sus prácticas en <em>Ethos IA</em></h2>
            <p className="intro">Elija cómo prefiere comunicarse.</p>
            <Canales />
          </div>
        </section>

        <section className="oscuro" aria-labelledby="t-redes">
          <div className="ancho">
            <h2 id="t-redes">Nuestras <em>redes sociales</em></h2>
            <p className="intro">Novedades, talleres y trabajos de Ethos IA.</p>
            <Redes />
          </div>
        </section>
      </main>

      <Visor abierto={abierto} cerrar={() => setAbierto(null)} />

      <PieAcademico
        division="IA"
        comunidad={false}
        whatsapp={WHATSAPP_PRACTICAS}
        texto="Prácticas preprofesionales con tutor profesional, cronograma aprobado y documentos firmados."
        cinta={null}
      />

      <style jsx>{`
        .app { --ancho: var(--ancho-max); min-height: 100vh; background: var(--c-fondo); color: var(--c-texto); font-family: var(--font-brand), -apple-system, sans-serif; overflow-x: clip; }
        /* El contenido (sin el margen lateral) mide --ancho, igual que el pie. */
        .ancho { box-sizing: border-box; width: 100%; max-width: calc(var(--ancho) + 2 * var(--gutter)); margin: 0 auto; padding: 0 var(--gutter); }
        section { position: relative; padding: 56px 0; scroll-margin-top: 72px; }
        h2 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(2rem, 4.8vw, 3.25rem); line-height: 1.12; margin: 0 auto 14px; max-width: 24ch; text-align: center; text-wrap: balance; }
        h2 em { font-style: normal; color: var(--c-teal); }

        .hero { box-sizing: border-box; isolation: isolate; min-height: calc(100svh / var(--z, 1)); display: flex; flex-direction: column; justify-content: center; overflow: hidden; padding: 96px 0 24px; background: radial-gradient(70% 50% at 70% 60%, rgba(4, 235, 255, 0.1), transparent 70%), linear-gradient(160deg, var(--c-azul-profundo), var(--c-azul) 50%, #0a2236); color: var(--c-claro); }
        .texto { max-width: 640px; container-type: inline-size; }
        .eyebrow { display: inline-flex; align-items: center; gap: 8px; font: 700 11px/1.3 var(--f-mono); letter-spacing: 0.16em; color: var(--c-cian); }
        .eyebrow i { width: 24px; height: 2px; background: var(--c-cian); }
        h1 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(2rem, 10.4cqi, 7rem); line-height: 1.08; letter-spacing: -0.01em; margin: 12px 0 0; }
        h1 span { display: block; color: var(--c-cian); }
        .sub { color: var(--c-claro-2); font-size: clamp(0.95rem, 1.6vw, 1.2rem); line-height: 1.6; margin: 14px 0 0; max-width: 56ch; }
        .unemi { display: flex; align-items: center; gap: 12px; margin: 18px 0 0; padding: 10px 14px; max-width: 36rem; border-radius: var(--r-lg); background: rgba(10, 27, 43, 0.82); border: 1px solid var(--c-azul-3); font-size: 13.5px; line-height: 1.5; color: var(--c-claro-2); }
        .anios { display: block; font-size: 1.15em; color: var(--c-cian); }
        .unemi a { color: var(--c-claro); font-weight: 700; text-underline-offset: 3px; }
        .unemi :global(img) { flex: none; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.35); }
        .acciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; max-width: 36rem; }
        .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 22px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); color: var(--c-claro); font-weight: 700; font-size: 14px; text-decoration: none; transition: transform var(--d-rapida), border-color var(--d-rapida); }
        .btn:hover { transform: translateY(-2px); border-color: var(--c-cian); }
        .acciones .btn { flex: 1 1 220px; }
        .btn.primario { background: var(--c-cian); border-color: var(--c-cian); color: var(--c-azul); box-shadow: var(--brillo-cian); }
        /* Cuadrado y dentro del contenedor: nunca lo cortan los bordes ni el alto de la pantalla. */
        .globo { box-sizing: border-box; aspect-ratio: 1; width: min(100%, 560px, calc(100svh / var(--z, 1) - 120px)); margin: 16px auto 0; }

        /* celular: todo el bloque inicial cabe en la primera pantalla; el globo toma el alto que sobra */
        @media (max-width: 639px) and (orientation: portrait) {
          .hero { justify-content: flex-start; padding: 92px 0 12px; }
          .hero > .ancho { flex: 1; display: flex; flex-direction: column; }
          .texto { display: contents; }
          .eyebrow { align-self: flex-start; font-size: 12px; letter-spacing: 0.04em; }
          h1 { font-size: clamp(1.85rem, 9vw, 2.6rem); margin-top: 4px; }
          .globo { order: 1; position: relative; flex: 1 0 140px; width: 100%; aspect-ratio: auto; margin: 0; }
          .globo :global(canvas) { position: absolute; inset: 0; }
          .sub { order: 2; font-size: clamp(0.8rem, 3.6vw, 0.95rem); line-height: 1.45; margin-top: 4px; }
          .unemi { order: 3; margin-top: 8px; padding: 8px 10px; gap: 10px; font-size: 12px; line-height: 1.4; }
          .unemi :global(img) { width: 36px; height: 36px; }
          .anios { font-size: 1.05em; }
          .acciones { order: 4; flex-wrap: nowrap; gap: 8px; margin-top: 10px; }
          .acciones .btn { flex: 1 1 0; min-height: 44px; padding: 4px 10px; font-size: 13px; line-height: 1.25; text-align: center; }
        }

        .stats { padding: 32px 0; background: linear-gradient(180deg, var(--c-azul-2), var(--c-azul)); border-top: 1px solid var(--c-azul-3); color: var(--c-claro); }
        .cifras { list-style: none; margin-block: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; text-align: center; }
        .cifras :global(.cifra) { box-sizing: border-box; height: 100%; display: flex; flex-direction: column; gap: 6px; padding: 18px; border-radius: var(--r-lg); background: rgba(10, 27, 43, 0.78); border: 1px solid var(--c-azul-3); }
        .cifras strong { font-size: clamp(1.8rem, 5vw, 2.8rem); line-height: 1; color: var(--c-cian); font-variant-numeric: lining-nums tabular-nums; }
        .cifras span { font-size: 13px; line-height: 1.4; color: var(--c-claro-2); }

        .oscuro { background: var(--c-azul); color: var(--c-claro); }
        .glow { background: radial-gradient(60% 55% at 50% 30%, rgba(4, 235, 255, 0.14), transparent 70%), linear-gradient(160deg, var(--c-azul-profundo), var(--c-azul) 55%, #0a2236); color: var(--c-claro); }
        .oscuro h2 em, .glow h2 em { color: var(--c-cian); }
        .intro { max-width: 60ch; margin: 0 auto 28px; padding: 0 16px; text-align: center; line-height: 1.6; color: var(--c-claro-2); }
        .angosto { max-width: clamp(1140px, 68vw, 1600px); }

        @media (min-width: 640px) { .cifras { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (min-width: 900px) {
          .hero > .ancho { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: var(--gutter); }
          .globo { width: min(100%, calc(100svh / var(--z, 1) - 120px)); margin: 0; justify-self: end; }
        }
        @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
      `}</style>
      {/* Con zoom, las reglas propias de pantallas grandes de los componentes compartidos duplicarían el tamaño. */}
      <style jsx global>{`
        html.escalado .app { --ancho: calc(var(--ancho-ef) * 0.828); }
        html.escalado .app .angosto { max-width: calc(var(--ancho) * 0.966); }
        html.escalado .hd-fila { max-width: calc(var(--ancho-ef) * 0.975); }
        html.escalado .hd-link { padding: 9px 10px; }
        html.escalado .app .cinta { padding: 56px 0 64px; }
        html.escalado .app .pie { font-size: 14px; }
        html.escalado .app .rej, html.escalado .app .legal { max-width: var(--ancho); }
        html.escalado .app .marca { font-size: 22px; }
        html.escalado .app .pie h2 { font-size: 13px; }
        html.escalado .app .legal { font-size: 12px; }
        html.escalado .app img.visor { max-width: clamp(460px, calc(var(--ancho-ef) * 0.34), 640px); }
        html.escalado dialog { height: calc(92vh / var(--z)); max-height: calc(96vh / var(--z)); }
      `}</style>
    </div>
  );
}
