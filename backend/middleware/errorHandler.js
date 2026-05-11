/**
 * Global Error Handler Middleware
 * Catches all errors and returns a clean JSON response.
 * Stack traces are only included in non-production environments.
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function (unused but required for Express to recognize error handler)
 * @returns {Object} - JSON response with success:false and error message
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  // Determine status code
  const statusCode = err.status || err.statusCode || 500;

  // Build response object
  const response = {
    success: false,
    message: err.message || 'Internal Server Error'
  };

  // Only include stack trace in development
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
