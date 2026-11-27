// Vite jumps to the next free port when 5173 is taken, so in development any
// localhost port is accepted unless WEB_ORIGIN pins an exact origin.
const LOCALHOST_CUALQUIER_PUERTO = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;

export function origenCors(webOrigin: string | undefined): string | RegExp {
  return webOrigin ?? LOCALHOST_CUALQUIER_PUERTO;
}
