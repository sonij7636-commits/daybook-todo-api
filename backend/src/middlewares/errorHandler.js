module.exports = function errorHandler(error, _request, response, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "Internal server error";

  if (error.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Request body contains invalid JSON";
  } else if (error.name === "ValidationError") {
    statusCode = 400;
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "Invalid task ID";
  }

  if (statusCode >= 500) {
    console.error(error);
    message = "Internal server error";
  }

  response.status(statusCode).json({ error: message });
};