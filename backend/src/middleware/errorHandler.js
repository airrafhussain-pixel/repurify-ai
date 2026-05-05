/**
 * Global error handler — catches anything passed to next(error)
 * Always returns a consistent JSON shape: { success, message, ...(dev: stack) }
 */
function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || err.status || 500;
  const isDev = process.env.NODE_ENV === 'development';

  // Log all 500s server-side
  if (statusCode >= 500) {
    console.error('💥 Server error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(isDev && { stack: err.stack }), // only expose stack in dev
  });
}

module.exports = errorHandler;
