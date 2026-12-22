const { AppError } = require('../utils/errors');

function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`));
  next();
}

function notFound() {
  throw new AppError(404, 'NOT_FOUND', 'Route not found');
}

function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') err = new AppError(400, 'INVALID_JSON', 'Body is not valid JSON');
  const known = err instanceof AppError;
  const status = known ? err.status : err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: {
      code: known ? err.code : status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST',
      message: status >= 500 ? 'Something went wrong' : err.message,
      ...(err.details && { details: err.details }),
    },
  });
}

module.exports = { logger, notFound, errorHandler };
