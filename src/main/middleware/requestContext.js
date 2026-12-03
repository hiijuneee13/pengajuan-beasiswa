const { randomUUID } = require('crypto');

// Setiap request diberi trace ID supaya satu kejadian bisa dilacak dari log sampai
// respons error. Yang dicatat hanya method, path lengkap (tanpa query string), status, dan durasi.
function requestContext(logger) {
  return (req, res, next) => {
    const traceId = req.get('x-trace-id') || randomUUID();
    req.traceId = traceId;
    res.set('x-trace-id', traceId);
    const start = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
      logger.info('request selesai', {
        traceId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        durationMs: Math.round(durationMs * 10) / 10,
      });
    });
    next();
  };
}

module.exports = { requestContext };
