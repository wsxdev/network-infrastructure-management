/**
 * Middleware de control de tasa (Rate Limiting) en memoria por IP.
 * Limita el número de peticiones dentro de una ventana fija (por defecto 10 req/min).
 */
export function createIpRateLimiter({
  windowMs = 60 * 1000,
  maxRequests = 10,
  code = 'RATE_LIMIT_EXCEEDED',
  message = 'Demasiadas solicitudes. Intenta nuevamente en 1 minuto.'
} = {}) {
  const hits = new Map();

  function middleware(req, res, next) {
    const now = Date.now();
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const record = hits.get(clientIp);

    if (!record || now >= record.resetAt) {
      hits.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        code,
        message
      });
    }

    record.count += 1;
    return next();
  }

  middleware.reset = () => {
    hits.clear();
  };

  return middleware;
}
