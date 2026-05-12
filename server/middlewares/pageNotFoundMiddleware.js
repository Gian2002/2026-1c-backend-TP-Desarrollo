/* function pageNotFoundHandler(_req, res) {
  return res.status(404).json({
    message: 'Ruta no encontrada'
  });
}*/

function pageNotFoundHandler(req, res, next) {
  const error = new AppError(404, 'Página no encontrada');
  next(error);
}

export default pageNotFoundHandler;
