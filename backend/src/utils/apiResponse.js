/**
 * Standardized API response helpers.
 * Every route handler uses these — keeps the JSON shape 100% consistent.
 */

const sendSuccess = (res, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({ success: true, ...data });
};

const sendError = (res, message = 'Something went wrong', statusCode = 500) => {
  return res.status(statusCode).json({ success: false, message });
};

const sendCreated = (res, data = {}) => sendSuccess(res, data, 201);

const sendNotFound = (res, message = 'Resource not found') => sendError(res, message, 404);

const sendUnauthorized = (res, message = 'Unauthorized') => sendError(res, message, 401);

const sendBadRequest = (res, message = 'Bad request') => sendError(res, message, 400);

module.exports = {
  sendSuccess,
  sendError,
  sendCreated,
  sendNotFound,
  sendUnauthorized,
  sendBadRequest,
};
