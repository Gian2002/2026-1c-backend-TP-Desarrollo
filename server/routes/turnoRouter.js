import express from 'express';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res,next)).catch(next);
};

router.route('/')
  .get(asyncHandler((req, res) => turnoController.obtenerTurnos(req, res)))
  .post(asyncHandler((req, res) => turnoController.crearTurno(req, res)))

router.route('/:id')
  .get(asyncHandler((req, res) => turnoController.obtenerTurnoPorId(req, res)))
  .put(asyncHandler((req, res, next) => turnoController.actualizarTurnoPorId(req, res, next)))
  .delete(asyncHandler((req, res) => turnoController.eliminarTurnoPorId(req, res)))

router.route('/:id/cancelar')
  .patch(asyncHandler((req, res) => turnoController.cancelarTurno(req, res)))

router.route('/:id/realizar')
  .patch(asyncHandler((req, res) => turnoController.realizarTurno(req, res)));

export default router;