const { v4: uuidv4 } = require('uuid');

module.exports = function LoggingMiddleware(logger) {
  return async (req, res, next) => {
    const requestId = req.headers['x-request-id'] || uuidv4();
    req.requestId = requestId;
    const start = Date.now();

    logger.info({ event: 'request_start', requestId, method: req.method, path: req.originalUrl, timestamp: new Date().toISOString() });

    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info({ event: 'request_end', requestId, status: res.statusCode, duration });
    });

    try {
      await next();
    } catch (err) {
      logger.error({ event: 'request_error', requestId, method: req.method, path: req.originalUrl, error: err.message, stack: err.stack });
      next(err);
    }
  };
};

