import AppError from '../errors/appErrors.js';

function pageNotFoundHandler(req, res, next) {
  const error = new AppError(404, 'Página no encontrada');
  next(error);
}

export default pageNotFoundHandler;
