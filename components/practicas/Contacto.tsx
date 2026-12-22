const GRUPO = 'https://chat.whatsapp.com/FTphuOz3cKc5NUUYrEY9SF';
const TEXTO = `Hola, Ethos IA. Me interesa realizar mis prácticas preprofesionales en la empresa.

Nombre:
Universidad:
Carrera y nivel:
Asignatura o itinerario de prácticas:
Horas requeridas:`;
const enc = encodeURIComponent;
export const WHATSAPP_PRACTICAS = `https://wa.me/593994274263?text=${enc(TEXTO)}`;
const REDES = [
  ['Facebook', 'Ethos IA', 'https://www.facebook.com/profile.php?id=61593810909958', '#1877f2', 'M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.2-.6.6-.6z'],
  ['Instagram', '@ethos.ia.ec', 'https://www.instagram.com/ethos.ia.ec/', 'linear-gradient(45deg,#f09433,#dc2743 50%,#bc1888)', 'M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM16.5 2h-9A5.5 5.5 0 0 0 2 7.5v9A5.5 5.5 0 0 0 7.5 22h9a5.5 5.5 0 0 0 5.5-5.5v-9A5.5 5.5 0 0 0 16.5 2zm3.6 14.5a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9A3.6 3.6 0 0 1 7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6z'],
  ['TikTok', '@ethos_ia_ec', 'https://www.tiktok.com/@ethos_ia_ec', 'linear-gradient(135deg,#000,#25283a)', 'M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.1-2.8V9.2a6.2 6.2 0 1 0 5.4 6.2V8.6a7.8 7.8 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.7z'],
  ['X', '@Ethos_IA_EC', 'https://x.com/Ethos_IA_EC', '#111', 'M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z'],
  ['YouTube', '@EthosIA-ec', 'https://www.youtube.com/@EthosIA-ec', '#e60000', 'M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15V9l5.8 3z'],
  ['GitHub', 'ethos-ia-ec', 'https://github.com/ethos-ia-ec', '#24292f', 'M12 1.5a10.5 10.5 0 0 0-3.3 20.5c.5.1.7-.2.7-.5v-1.9c-2.9.6-3.5-1.3-3.5-1.3-.5-1.2-1.2-1.5-1.2-1.5-.9-.7.1-.6.1-.6 1 .1 1.6 1.1 1.6 1.1.9 1.6 2.5 1.1 3.1.9.1-.7.4-1.1.7-1.4-2.3-.3-4.8-1.2-4.8-5.2 0-1.1.4-2.1 1.1-2.8-.1-.3-.5-1.3.1-2.8 0 0 .9-.3 2.9 1.1a10 10 0 0 1 5.2 0c2-1.4 2.9-1.1 2.9-1.1.6 1.5.2 2.5.1 2.8.7.7 1.1 1.7 1.1 2.8 0 4-2.5 4.9-4.8 5.2.4.3.7 1 .7 2v2.9c0 .3.2.6.7.5A10.5 10.5 0 0 0 12 1.5z'],
];

export function Canales() {
  return (
    <div className="tres">
      <a className="cont grupo" href={GRUPO} target="_blank" rel="noopener noreferrer">
        <h3>Grupo de Prácticas Preprofesionales</h3>
        <span className="burbuja">¡Bienvenidos! Aquí compartimos información sobre vinculación, cronogramas e informes.</span>
        <span className="burbuja yo">Quiero unirme al grupo 🙋</span>
        <b>Unirme al grupo</b>
      </a>
      <a className="cont wa" href={WHATSAPP_PRACTICAS} target="_blank" rel="noopener noreferrer">
        <h3>Contáctenos por WhatsApp</h3>
        <span>+593 99 427 4263</span>
        <span className="burbuja yo">{TEXTO}</span>
        <b>Escribir a la empresa</b>
      </a>
      <style jsx>{`
        .tres { display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; }
        .cont { display: flex; flex-direction: column; gap: 14px; padding: 26px; border-radius: 24px; border: 1px solid rgba(255, 255, 255, 0.14); color: #fff; text-decoration: none; transition: transform 0.3s, box-shadow 0.3s; }
        .cont:hover { transform: translateY(-6px); box-shadow: 0 22px 50px rgba(0, 0, 0, 0.45); }
        .grupo { background: linear-gradient(150deg, #053f38, #075e54 55%, #128c7e); }
        .wa { background: linear-gradient(150deg, #0a1b2b, #0c4a3a); }
        h3 { margin: 0; font-size: 21px; }
        .burbuja { align-self: flex-start; max-width: 92%; padding: 10px 14px; border-radius: 16px 16px 16px 4px; background: #fff; color: #0b1a12; font-size: 13.5px; }
        .yo { white-space: pre-line; align-self: flex-end; border-radius: 16px 16px 4px 16px; background: #dcf8c6; }
        b { margin-top: auto; padding: 12px 20px; border-radius: var(--r-pill); background: #fff; color: #05111e; text-align: center; }
        @media (min-width: 900px) { .tres { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
        @media (prefers-reduced-motion: reduce) { .cont, .cont:hover { transition: none; transform: none; } }
      `}</style>
    </div>
  );
}

export function Redes() {
  return (
    <ul>
      {REDES.map(([nombre, usuario, href, fondo, trazo]) => (
        <li key={nombre}>
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ background: fondo }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={trazo} fill="currentColor" /></svg>
            {nombre}<small>{usuario}</small>
          </a>
        </li>
      ))}
      <style jsx>{`
        ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
        a { position: relative; box-sizing: border-box; display: flex; flex-direction: column; justify-content: flex-end; aspect-ratio: 1; padding: 18px; border-radius: 24px; color: #fff; font-weight: 800; font-size: 19px; text-decoration: none; transition: transform 0.35s var(--ease); }
        a:hover { transform: translateY(-8px) rotate(-2deg) scale(1.03); }
        svg { position: absolute; left: 18px; top: 18px; width: 46%; height: 46%; transition: transform 0.35s; }
        a:hover svg { transform: scale(1.12); }
        small { font-weight: 500; font-size: 12px; overflow-wrap: anywhere; }
        @media (min-width: 640px) { ul { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
        @media (min-width: 900px) { ul { grid-template-columns: repeat(6, minmax(0, 1fr)); } }
        @media (prefers-reduced-motion: reduce) { a, a:hover, svg { transition: none; transform: none; } }
      `}</style>
    </ul>
  );
}
