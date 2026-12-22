import { useState } from 'react';
import { COMPANY_EMAIL } from '../../lib/contactLinks';

const DOCX = '/descargas/hoja-de-vida-practicas-ethos-ia.docx';
const ASUNTO = 'Postulación a prácticas preprofesionales – [carrera] – [asignatura o itinerario]';
const CUERPO = `Señores
Departamento de Talento Humano
ETHOSLAB S.A.S. (Ethos IA)

De mi consideración:

Yo, [nombres y apellidos], estudiante de [nivel] de la carrera de [carrera] en [universidad], solicito que se considere mi postulación para realizar las prácticas preprofesionales en su empresa, correspondientes a la asignatura o itinerario [nombre tal como consta en su matrícula], por un total de [número] horas, con disponibilidad [días y horario].

Adjunto mi hoja de vida, el certificado de matrícula y la constancia de inscripción en prácticas preprofesionales.

Me comprometo a cumplir estrictamente el cronograma de actividades que se apruebe y autorizo el tratamiento de mis datos personales exclusivamente para evaluar esta postulación.

Atentamente,
[nombres y apellidos]
[teléfono]`;
const enc = encodeURIComponent;
const GMAIL = `https://mail.google.com/mail/?view=cm&fs=1&to=${COMPANY_EMAIL}&su=${enc(ASUNTO)}&body=${enc(CUERPO)}`;
const MAILTO = `mailto:${COMPANY_EMAIL}?subject=${enc(ASUNTO)}&body=${enc(CUERPO)}`;

export default function Postulacion() {
  const [copiar, setCopiar] = useState('Copiar mensaje');
  // En teléfonos se abre la app de correo; en computadora, la redacción de Gmail.
  const redactar = (e: React.MouseEvent) => {
    if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) { e.preventDefault(); window.location.href = MAILTO; }
  };
  const copia = () => navigator.clipboard.writeText(CUERPO).then(() => setCopiar('Mensaje copiado'), () => setCopiar('Seleccione y copie el texto'));

  return (
    <>
      <div className="cols">
        <div className="bloque">
          <span className="paso">PASO 1</span>
          <h3>Complete su hoja de vida</h3>
          {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
          <img className="visor hoja" src="/practicas/formato-hoja-de-vida.png" alt="Vista previa del formato de hoja de vida" loading="lazy" />
          <div className="acc"><a className="b lleno" href={DOCX} download>Descargar formato en Word</a></div>
        </div>
        <div className="bloque">
          <span className="paso">PASO 2</span>
          <h3>Envíe su correo a {COMPANY_EMAIL}</h3>
          <div className="visor correo" tabIndex={0} role="region" aria-label="Texto del correo">{`Asunto: ${ASUNTO}\n\n${CUERPO}`}</div>
          <div className="acc">
            <a className="b lleno" href={GMAIL} onClick={redactar} target="_blank" rel="noopener noreferrer">Redactar en Gmail</a>
            <button type="button" className="b" onClick={copia}>{copiar}</button>
          </div>
        </div>
      </div>
      <strong>Adjunte:</strong>
      <ul>
        <li>Su hoja de vida en este formato, guardada en PDF.</li>
        <li>El certificado de matrícula del periodo vigente.</li>
        <li>La constancia del SGA de que está inscrito en prácticas preprofesionales, con la asignatura o itinerario y las horas.</li>
      </ul>
      <ol>
        <li><b>Análisis del perfil</b>El departamento de Talento Humano revisa su carrera, su asignatura o itinerario y sus documentos.</li>
        <li><b>Aceptación y cronograma</b>Si su perfil es admitido, se gestionan la aceptación en el SGA y el cronograma de actividades.</li>
        <li><b>Cumplimiento estricto</b>Para aprobar las prácticas, el cronograma debe cumplirse en su totalidad. Enviar la postulación no garantiza la admisión.</li>
      </ol>
      <style jsx>{`
        .cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: clamp(16px, 2vw, 28px); }
        .bloque { display: grid; grid-row: span 4; grid-template-rows: subgrid; row-gap: 14px; justify-items: stretch; min-width: 0; padding: clamp(16px, 2.2vw, 32px); border-radius: 24px; border: 1px solid rgba(4, 235, 255, 0.25); background: linear-gradient(165deg, #10283d, #071726); }
        h3 { margin: 0; font: 400 clamp(1.2rem, 1.8vw, 1.75rem)/1.25 Georgia, serif; overflow-wrap: anywhere; }
        .paso { color: var(--c-cian); font-size: 13px; font-weight: 700; }
        .visor { box-sizing: border-box; min-width: 0; width: 100%; max-width: 460px; justify-self: center; border-radius: 14px; }
        .hoja { height: auto; box-shadow: 0 18px 36px rgba(0, 0, 0, 0.5); }
        .correo { background: #fff; color: #0b1a2b; padding: clamp(14px, 1.6vw, 24px); font-size: clamp(13px, 1vw, 16px); line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
        .acc { display: flex; flex-wrap: wrap; justify-content: center; align-content: start; gap: 10px; }
        .b { display: inline-flex; align-items: center; justify-content: center; min-height: 46px; padding: 0 20px; border-radius: var(--r-pill); border: 1px solid var(--c-cian); background: none; color: var(--c-claro); font: 700 14px var(--font-brand), sans-serif; text-decoration: none; cursor: pointer; }
        .lleno { background: var(--c-cian); color: var(--c-azul); }
        strong { display: block; margin: 28px 0 12px; text-align: center; }
        ul, ol { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
        ul li { padding: 14px 16px; border-radius: 14px; border: 1px solid rgba(4, 235, 255, 0.22); font-size: 14px; line-height: 1.6; color: var(--c-claro-2); text-align: center; text-wrap: balance; }
        ol { margin-top: 28px; }
        ol li { border-top: 2px solid var(--c-cian); padding-top: 12px; font-size: 14px; line-height: 1.6; color: var(--c-claro-2); }
        b { display: block; color: var(--c-claro); font: 400 18px Georgia, serif; }
        @media (min-width: 720px) { ul, ol { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (min-width: 900px) {
          .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .visor { justify-self: center; height: auto; aspect-ratio: 662 / 936; max-width: clamp(460px, 34vw, 640px); }
          .hoja { object-fit: contain; }
          .correo { overflow-y: auto; font-size: clamp(12.5px, 0.8vw, 15.5px); }
        }
      `}</style>
    </>
  );
}
