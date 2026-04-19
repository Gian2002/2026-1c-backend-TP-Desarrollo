const AppError = require("../errors/appErrors");

function errorHandler(error, _req, res, next) {

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({
      message: "Error al parsear JSON"
    });
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({
      message: error.message
    });
  }

  return res.status(500).json({
    message: "Error interno del servidor",
    error: error.message
  });
}

module.exports = errorHandler;