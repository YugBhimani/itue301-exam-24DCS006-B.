/**
 * Global request logger middleware.
 * Logs HTTP method, path, final status code, and response duration once the response finishes.
 */
const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${duration} ms]`);
  });

  next();
};

module.exports = requestLogger;
