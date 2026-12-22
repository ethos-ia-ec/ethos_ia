// CSP en modo "report-only": el navegador evalúa la política y reporta
// violaciones en la consola sin bloquear nada todavía. Antes de pasarla a
// Content-Security-Policy (bloqueante) hay que navegar el sitio completo con
// las devtools abiertas y confirmar que no aparece ningún warning de CSP --
// Next.js a veces necesita 'unsafe-inline' en script-src para su script de
// hidratación según la versión/configuración, así que se arranca permisivo
// ahí y se endurece después de verificar en la práctica.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: https://*.supabase.co https://i.ytimg.com https://*.googleusercontent.com https://avatars.githubusercontent.com https://*.fbsbx.com",
  "media-src 'self' https://*.supabase.co",
  "frame-src 'self' https://www.youtube-nocookie.com https://player.vimeo.com",
  "connect-src 'self' https://*.supabase.co https://api.anthropic.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  // Fotos de Ethos Noticias: Supabase Storage (bucket «noticias») y miniaturas de YouTube.
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/noticias/**' },
      { protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' },
      // Supabase local de `npm run dev` (solo en desarrollo).
      ...(process.env.NODE_ENV !== 'production'
        ? [{ protocol: 'http', hostname: '127.0.0.1', port: '54321', pathname: '/storage/v1/object/public/noticias/**' }]
        : []),
    ],
    ...(process.env.NODE_ENV !== 'production' ? { dangerouslyAllowLocalIP: true } : {}),
  },
  // Build liviano para contenedores (ver Dockerfile). Solo se activa cuando el
  // propio Dockerfile define DOCKER_BUILD=1 -- activarlo siempre rompe el build
  // en Vercel (el tracing de archivos de Vercel no es compatible con "standalone").
  ...(process.env.DOCKER_BUILD === '1' ? { output: 'standalone' } : {}),

  async redirects() {
    return [
      { source: '/privacidad.html', destination: '/privacidad', permanent: true },
      { source: '/academia/asesor', destination: '/academico/asesor', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Content-Security-Policy-Report-Only', value: CSP },
        ],
      },
      {
        // Evidencias con nombres de estudiantes: se consultan desde /practicas, sin aparecer sueltas en buscadores.
        source: '/practicas/evidencias/:archivo*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex' }, { key: 'X-Frame-Options', value: 'SAMEORIGIN' }],
      },
      {
        // Videos y fotos de las noticias: el navegador los guarda 30 días y no los vuelve a descargar.
        // shortcut: si se reemplaza un archivo con el mismo nombre, algunos lectores verán el viejo hasta 30 días; cambiar el nombre al reemplazarlo.
        source: '/noticias/:archivo(.*\\.(?:mp4|webp|jpg|png))',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
};

module.exports = nextConfig;
