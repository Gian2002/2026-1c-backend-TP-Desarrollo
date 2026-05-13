import express from 'express';
import NotificacionesController from '../controller/notificacionesController.js';

const notificacionesController = NotificacionesController.instance();

const router = express.Router({ mergeParams: true });

router.route('/notificaciones')
    .get((req, res) => notificacionesController.obtenerNotificaciones(req, res));

router.route('/notificacionesNuevas')
    .get((req, res) => notificacionesController.obtenerNotificacionesNuevas(req, res));

router.route('/notificacionesLeidas')
    .get((req, res) => notificacionesController.obtenerNotificacionesLeidas(req, res));

router.route('/notificacionesNuevas/:notificacionId')
    .put((req, res) => notificacionesController.marcarNotificacionComoLeida(req, res));

export default router;