const { AppError, NotFoundError } = require('../utils/errors');

function notFoundHandler(req, _res, next) {
  next(new NotFoundError('Endpoint tidak ditemukan'));
}

// Satu-satunya tempat error diubah menjadi respons HTTP.
// Error tak terduga (bug) dijawab dengan pesan umum; detailnya hanya masuk log,
// supaya stack trace atau isi data tidak sampai ke klien.
function errorHandler(logger) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, _next) => {
    let appError = err;

    if (err && err.type === 'entity.parse.failed') {
      appError = new AppError('Body bukan JSON yang valid', {
        statusCode: 400,
        code: 'JSON_TIDAK_VALID',
      });
    } else if (err && err.type === 'entity.too.large') {
      appError = new AppError('Body terlalu besar', {
        statusCode: 413,
        code: 'BODY_TERLALU_BESAR',
      });
    }

    if (!(appError instanceof AppError)) {
      logger.error('kesalahan tak terduga', {
        traceId: req.traceId,
        errorName: err && err.name,
        errorMessage: err && err.message,
      });
      appError = new AppError('Terjadi kesalahan pada server');
    } else if (appError.statusCode >= 500) {
      logger.error('kesalahan server', { traceId: req.traceId, code: appError.code });
    } else {
      logger.warn('request ditolak', {
        traceId: req.traceId,
        code: appError.code,
        status: appError.statusCode,
      });
    }

    res.status(appError.statusCode).json({
      error: {
        code: appError.code,
        message: appError.message,
        ...(appError.details ? { details: appError.details } : {}),
        traceId: req.traceId,
      },
    });
  };
}

module.exports = { notFoundHandler, errorHandler };
