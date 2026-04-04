/**
 * Standardised JSON response helper.
 */
const apiResponse = (res, statusCode, message, data = null) => {
  const payload = { success: statusCode < 400, message };
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
};

export default apiResponse;
