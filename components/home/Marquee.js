const ELEMENTOS = [
  ['OWASP Top 10', 'owasp'], ['NIST 800-61', 'nist'], ['ISO/IEC 27001', 'iso'], ['LOPDP Ecuador', 'lopdp'],
  ['Docker', 'docker'], ['GitHub Actions', 'actions'], ['Trivy', 'trivy'], ['OWASP ZAP', 'zap'],
  ['Semgrep', 'semgrep'], ['Next.js', 'nextjs'], ['React', 'react'], ['Supabase', 'supabase'],
];

// Cinta de estándares y herramientas con las que trabajamos. Se detiene al pasar el cursor o al tocarla, y con «reducir movimiento».
export default function Marquee() {
  const fila = [...ELEMENTOS, ...ELEMENTOS];
  return (
    <section className="cinta" aria-label="Estándares y herramientas">
      <div className="pista">
        {fila.map(([nombre, icono], i) => (
          <span key={`${nombre}-${i}`} aria-hidden={i >= ELEMENTOS.length}>
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático de 24 px: no hay nada que optimizar */}
            <img src={`/home/iconos/${icono}.svg`} alt="" width="24" height="24" loading="lazy" />
            {nombre}
          </span>
        ))}
      </div>
      <style jsx>{`
        .cinta { background: #eaf2f8; border-top: 1px solid rgba(5,17,30,0.06); border-bottom: 1px solid rgba(5,17,30,0.06); overflow: hidden; padding: 14px 0; }
        .pista { display: flex; gap: 14px; width: max-content; padding: 4px 0; animation: mover 38s linear infinite; }
        .cinta:hover .pista, .cinta:active .pista { animation-play-state: paused; }
        span { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; white-space: nowrap; background: #fff; border: 1px solid rgba(5,17,30,0.1); border-radius: 999px; padding: 0 20px 0 14px; font-size: 14px; font-weight: 600; color: #05111e; transition: translate 0.2s, box-shadow 0.2s; }
        img { width: 24px; height: 24px; object-fit: contain; transition: scale 0.2s; }
        span:hover { translate: 0 -3px; box-shadow: 0 8px 18px rgba(11,95,117,0.25); }
        span:hover img { scale: 1.25; }
        @keyframes mover { to { transform: translateX(-50%); } }
        @media (prefers-reduced-motion: reduce) { .pista { animation: none; flex-wrap: wrap; width: auto; justify-content: center; padding: 4px 20px; } span, img { transition: none; } }
      `}</style>
    </section>
  );
}
