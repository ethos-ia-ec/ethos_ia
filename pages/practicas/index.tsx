import Image from 'next/image';
import { useState } from 'react';
import Header from '../../components/home/Header';
import Reveal from '../../components/Reveal';
import Seo from '../../components/Seo';
import CintaUniversidades from '../../components/academico/CintaUniversidades';
import GloboConocimiento from '../../components/academico/GloboConocimiento';
import PieAcademico from '../../components/academico/PieAcademico';
import Expedientes from '../../components/practicas/Expedientes';
import Trabajos from '../../components/practicas/Trabajos';
import Procedimiento from '../../components/practicas/Procedimiento';
import Postulacion from '../../components/practicas/Postulacion';
import Visor, { type Abierto } from '../../components/practicas/Visor';
import { Canales, Redes, WHATSAPP_PRACTICAS } from '../../components/practicas/Contacto';
import { ALUMNOS } from '../../components/practicas/datos';
import { migas } from '../../lib/seo';

const PALABRAS = [
  'Ciberseguridad', 'Soporte técnico', 'Redes', 'Desarrollo web', 'Bases de datos', 'Inteligencia artificial',
  'Mesa de ayuda', 'Servidores', 'Calidad de software', 'Análisis forense', 'Automatización', 'Talento humano',
  'Trabajo social', 'UNEMI', 'Cronograma', 'Tutor profesional', 'Informe final', 'Certificado',
];

const HORAS = ALUMNOS.reduce((s, a) => s + a.horas, 0);
const CIFRAS = [
  { valor: String(ALUMNOS.length), etiqueta: 'estudiantes de la UNEMI' },
  { valor: HORAS.toLocaleString('es-EC'), etiqueta: 'horas de práctica' },
  { valor: String(ALUMNOS.reduce((n, a) => n + Object.keys(a.documentos).length, 0)), etiqueta: 'documentos para consultar' },
];
export default function Practicas() {
  const [abierto, setAbierto] = useState<Abierto>(null);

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
                <span>Ya hemos recibido estudiantes de la <strong>Universidad Estatal de Milagro</strong>.</span>
              </p>
              <div className="acciones">
                <a className="btn primario" href="#postule">Quiero postular</a>
                <a className="btn" href="#procedimiento">Conocer el procedimiento</a>
              </div>
            </div>
          </div>
          <div className="globo" aria-hidden="true"><GloboConocimiento palabras={PALABRAS} /></div>
        </section>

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
        .ancho { box-sizing: border-box; width: 100%; max-width: var(--ancho); margin: 0 auto; padding: 0 16px; }
        section { position: relative; padding: 56px 0; scroll-margin-top: 72px; }
        h2 { font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: clamp(2rem, 4.8vw, 3.25rem); line-height: 1.12; margin: 0 auto 14px; max-width: 24ch; text-align: center; text-wrap: balance; }
        h2 em { font-style: normal; color: var(--c-teal); }

        .hero { box-sizing: border-box; isolation: isolate; min-height: 100svh; display: flex; flex-direction: column; justify-content: center; overflow: hidden; padding: 96px 0 8px; background: radial-gradient(70% 50% at 70% 60%, rgba(4, 235, 255, 0.1), transparent 70%), linear-gradient(160deg, var(--c-azul-profundo), var(--c-azul) 50%, #0a2236); color: var(--c-claro); }
        .hero > .ancho { z-index: 1; }
        .texto { max-width: 640px; }
        .eyebrow { display: inline-flex; align-items: center; gap: 8px; font: 700 11px/1.3 var(--f-mono); letter-spacing: 0.16em; color: var(--c-cian); }
        .eyebrow i { width: 24px; height: 2px; background: var(--c-cian); }
        h1 { font-size: clamp(2.1rem, 9.4vw, 4.6rem); line-height: 1.04; letter-spacing: -0.02em; margin: 12px 0 0; }
        h1 span { display: block; color: var(--c-cian); }
        .sub { color: var(--c-claro-2); font-size: clamp(0.95rem, 1.6vw, 1.2rem); line-height: 1.6; margin: 14px 0 0; max-width: 56ch; }
        .unemi { display: flex; align-items: center; gap: 12px; margin: 18px 0 0; padding: 10px 14px; max-width: 54ch; border-radius: var(--r-lg); background: rgba(10, 27, 43, 0.82); border: 1px solid var(--c-azul-3); font-size: 13.5px; line-height: 1.5; color: var(--c-claro-2); }
        .unemi :global(img) { flex: none; border-radius: 50%; border: 1px solid rgba(255, 255, 255, 0.35); }
        .acciones { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
        .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 22px; border-radius: var(--r-pill); border: 1px solid var(--c-azul-3); color: var(--c-claro); font-weight: 700; font-size: 14px; text-decoration: none; transition: transform var(--d-rapida), border-color var(--d-rapida); }
        .btn:hover { transform: translateY(-2px); border-color: var(--c-cian); }
        .acciones .btn { flex: 0 1 280px; }
        .btn.primario { background: var(--c-cian); border-color: var(--c-cian); color: var(--c-azul); box-shadow: var(--brillo-cian); }
        .globo { position: relative; flex: 1 1 auto; min-height: 260px; }

        .stats { padding: 32px 0; background: linear-gradient(180deg, var(--c-azul-2), var(--c-azul)); border-top: 1px solid var(--c-azul-3); color: var(--c-claro); }
        .cifras { list-style: none; margin-block: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
        .cifras :global(.cifra) { box-sizing: border-box; height: 100%; display: flex; flex-direction: column; gap: 6px; padding: 18px; border-radius: var(--r-lg); background: rgba(10, 27, 43, 0.78); border: 1px solid var(--c-azul-3); }
        .cifras strong { font-size: clamp(1.8rem, 5vw, 2.8rem); line-height: 1; color: var(--c-cian); font-variant-numeric: tabular-nums; }
        .cifras span { font-size: 13px; line-height: 1.4; color: var(--c-claro-2); }

        .oscuro { background: var(--c-azul); color: var(--c-claro); }
        .glow { background: radial-gradient(60% 55% at 50% 30%, rgba(4, 235, 255, 0.14), transparent 70%), linear-gradient(160deg, var(--c-azul-profundo), var(--c-azul) 55%, #0a2236); color: var(--c-claro); }
        .oscuro h2 em, .glow h2 em { color: var(--c-cian); }
        .intro { max-width: 60ch; margin: 0 auto 28px; padding: 0 16px; text-align: center; line-height: 1.6; color: var(--c-claro-2); }
        .angosto { max-width: clamp(1140px, 68vw, 1600px); }

        @media (min-width: 640px) { .ancho { padding: 0 var(--gutter); } }
        @media (min-width: 900px) {
          .hero { padding: 110px 0 40px; }
          .texto { max-width: min(600px, 50%); }
          h1 { font-size: 3.5rem; }
          .globo { position: absolute; z-index: 0; top: 64px; bottom: 0; left: 52%; right: -6%; min-height: 0; }
          .cifras { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }
        @media (min-width: 1280px) { h1 { font-size: 4.8rem; } .globo { left: 62%; right: -8%; } }
        @media (min-width: 1920px) { .app { --ancho: 1560px; } h1 { font-size: 6.4rem; } .texto { max-width: min(820px, 50%); } }
        @media (min-width: 2560px) { .app { --ancho: 2080px; } h1 { font-size: 7.6rem; } .sub { font-size: 1.6rem; } .texto { max-width: min(1040px, 50%); } }
        @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
      `}</style>
    </div>
  );
}
