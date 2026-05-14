import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { turnoController } from '../controller/index.js';

const router = express.Router();

router.route('/')
  .get(asyncHandler((req, res, next) => turnoController.obtenerTurnos(req, res, next)))
  .post(asyncHandler((req, res, next) => turnoController.crearTurno(req, res, next)))

router.route('/disponibles')
  .get(asyncHandler((req, res, next) => turnoController.buscarTurnosDisponibles(req, res, next)))

router.route('/:id')
  .get(asyncHandler((req, res, next) => turnoController.obtenerTurnoPorId(req, res, next)))
  .put(asyncHandler((req, res, next) => turnoController.actualizarTurnoPorId(req, res, next)))
  .delete(asyncHandler((req, res, next) => turnoController.eliminarTurnoPorId(req, res, next)))

router.route('/:id/cancelar')
  .patch(asyncHandler((req, res, next) => turnoController.cancelarTurno(req, res, next)))

router.route('/:id/reprogramar')
  .patch(asyncHandler((req, res, next) => turnoController.reprogramarTurno(req, res, next)))

router.route('/:id/aceptar')
  .patch(asyncHandler((req, res, next) => turnoController.aceptarTurno(req, res, next)))

router.route('/:id/realizar')
  .patch(asyncHandler((req, res, next) => turnoController.realizarTurno(req, res, next)));

export default router;
