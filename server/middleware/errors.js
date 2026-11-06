function notFoundHandler(request, response) {
  response.status(404).json({ message: `Route ${request.method} ${request.originalUrl} was not found.` });
}

function errorHandler(error, _request, response, _next) {
  if (error.name === 'ValidationError') {
    return response.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(' ') });
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: 'A record with this value already exists.' });
  }
  if ((error.statusCode || 500) >= 500) console.error(error);
  return response.status(error.statusCode || 500).json({ message: error.message || 'An unexpected server error occurred.' });
}

module.exports = { notFoundHandler, errorHandler };
