import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import NotificacionesController from '../controller/notificacionesController.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const notificacionesController = NotificacionesController.instance();

const router = express.Router({ mergeParams: true });

router.route('/notificaciones')
    .get(verificarToken, asyncHandler((req, res, next) => notificacionesController.obtenerNotificaciones(req, res, next)));

router.route('/notificacionesNuevas')
    .get(verificarToken, asyncHandler((req, res, next) => notificacionesController.obtenerNotificacionesNuevas(req, res, next)));

router.route('/notificacionesLeidas')
    .get(verificarToken, asyncHandler((req, res, next) => notificacionesController.obtenerNotificacionesLeidas(req, res, next)));

router.route('/notificacionesNuevas/:notificacionId')
    .put(verificarToken, asyncHandler((req, res, next) => notificacionesController.marcarNotificacionComoLeida(req, res, next)));

export default router;