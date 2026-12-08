/**
 * Global error handling middleware (must be registered last in server.js).
 * Maps Mongoose/MongoDB errors to safe HTTP status codes without exposing stack traces.
 */
const errorHandler = (err, req, res, next) => {
  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; ')
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const duplicateField = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}. Please use a different value.`
    });
  }

  // Mongoose invalid ObjectId or cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'identifier'} provided.`
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 ? 'Internal server error' : err.message || 'Request failed';

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
