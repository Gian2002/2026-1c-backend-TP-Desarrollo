import jwt from 'jsonwebtoken';
import AppError from '../errors/appErrors.js';

const verificarToken = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return next(new AppError(401, 'Token requerido'));
  }

  try {
    const token = auth.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return next(new AppError(401, 'Token inválido o expirado'));
  }
};

export const verificarRol = (...roles) => (req, res, next) => {
    if (req.user.rol === 'admin') return next();
    if (!roles.includes(req.user.rol)) {
        return next(new AppError('No tenés permisos para acceder a este recurso', 403));
    }
    next();
};

export default verificarToken;