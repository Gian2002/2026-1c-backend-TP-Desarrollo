import AppError from '../errors/appErrors.js';

function errorHandler(error, _req, res, _next) {

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({ message: "Error al parsear JSON" });
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error('Error inesperado:', error);
  return res.status(500).json({ message: "Error interno del servidor" });
  
}

export default errorHandler;