import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import NotificacionesController from '../controller/notificacionesController.js';

const notificacionesController = NotificacionesController.instance();

const router = express.Router({ mergeParams: true });

router.route('/notificaciones')
    .get((req, res) => notificacionesController.obtenerNotificaciones(req, res));

router.route('/notificacionesNuevas')
    .get(asyncHandler((req, res, next) => notificacionesController.obtenerNotificacionesNuevas(req, res, next)));

router.route('/notificacionesLeidas')
    .get(asyncHandler((req, res, next) => notificacionesController.obtenerNotificacionesLeidas(req, res, next)));

router.route('/notificacionesNuevas/:notificacionId')
    .put(asyncHandler((req, res, next) => notificacionesController.marcarNotificacionComoLeida(req, res, next)));

export default router;