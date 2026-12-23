// Iconos genéricos (trazo de 1.7 en 24x24) que aluden a cada concepto; no son logotipos de marca.
const ELEMENTOS = [
  ['OWASP Top 10', 'M12 3.5 2.5 20h19L12 3.5ZM12 10v4.5M12 17.4v.1'], // alerta de riesgo
  ['NIST 800-61', 'M6 18v-6a6 6 0 0 1 12 0v6M4 21h16v-3H4zM12 2v2M3.5 5.5 5 7M20.5 5.5 19 7'], // respuesta a incidentes
  ['ISO/IEC 27001', 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM9.5 9l1.8 1.8L14.8 7.4M8.5 14 7 21l5-2.5 5 2.5-1.5-7'], // certificación
  ['LOPDP Ecuador', 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 14.5v3'], // datos protegidos
  ['Docker', 'M3 13h5v7H3zM9.5 13h5v7h-5zM16 13h5v7h-5zM9.5 4h5v7h-5z'], // contenedores
  ['GitHub Actions', 'M3 4h7v6H3zM14 14h7v6h-7zM6.5 10v4a3 3 0 0 0 3 3H14M11 14l3 3-3 3'], // flujo automatizado
  ['Trivy', 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13ZM15.5 15.5 21 21M10.5 8v5M8 10.5h5'], // escáner
  ['OWASP ZAP', 'M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z'], // prueba de ataque
  ['Semgrep', 'm8 6-6 6 6 6M16 6l6 6-6 6M13.5 4l-3 16'], // análisis de código
  ['Next.js', 'M3 4h18v16H3zM3 9h18M7 6.5h.1M10 6.5h.1M9 14.5h6M12.5 12l2.5 2.5-2.5 2.5'], // aplicación web
  ['React', 'M4 4h7v7H4zM4 13h7v7H4zM13 13h7v7h-7zM16.5 3l4.5 4.5-4.5 4.5L12 7.5z'], // componentes
  ['Supabase', 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3ZM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3'], // base de datos
];

// Cinta de estándares y herramientas con las que trabajamos. Se detiene al pasar el cursor o con «reducir movimiento».
export default function Marquee() {
  const fila = [...ELEMENTOS, ...ELEMENTOS];
  return (
    <section className="cinta" aria-label="Estándares y herramientas">
      <div className="pista">
        {fila.map(([t, d], i) => (
          <span key={`${t}-${i}`} aria-hidden={i >= ELEMENTOS.length}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
            {t}
          </span>
        ))}
      </div>
      <style jsx>{`
        .cinta { background: #eaf2f8; border-top: 1px solid rgba(5,17,30,0.06); border-bottom: 1px solid rgba(5,17,30,0.06); overflow: hidden; padding: 18px 0; }
        .pista { display: flex; gap: 14px; width: max-content; animation: mover 38s linear infinite; }
        .cinta:hover .pista { animation-play-state: paused; }
        span { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; background: #fff; border: 1px solid rgba(5,17,30,0.1); border-radius: 999px; padding: 8px 18px; font-size: 13.5px; font-weight: 600; color: #0b5f75; }
        @keyframes mover { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .pista { animation: none; flex-wrap: wrap; width: auto; justify-content: center; padding: 0 20px; } span[aria-hidden='true'] { display: none; } }
      `}</style>
    </section>
  );
}
