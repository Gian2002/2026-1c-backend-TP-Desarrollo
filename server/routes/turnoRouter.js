import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { turnoController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(verificarToken, asyncHandler((req, res, next) => turnoController.obtenerTurnos(req, res, next)))
  .post(verificarToken, verificarRol('paciente'), asyncHandler((req, res, next) => turnoController.crearTurno(req, res, next)))

router.route('/disponibles')
  .get( verificarToken, verificarRol('paciente', 'medico'), asyncHandler((req, res, next) => turnoController.buscarTurnosDisponibles(req, res, next)))

router.route('/:id')
  .get(verificarToken, asyncHandler((req, res, next) => turnoController.obtenerTurnoPorId(req, res, next)))
  .put(verificarToken, verificarRol('medico', 'paciente'), asyncHandler((req, res, next) => turnoController.actualizarTurnoPorId(req, res, next)))
  .delete(verificarToken, asyncHandler((req, res, next) => turnoController.eliminarTurnoPorId(req, res, next)))

router.route('/:id/cancelar')
  .patch( verificarToken, verificarRol('medico', 'paciente'),asyncHandler((req, res, next) => turnoController.cancelarTurno(req, res, next)))

router.route('/:id/reprogramar')
  .patch(verificarToken, verificarRol('paciente', 'medico'), asyncHandler((req, res, next) => turnoController.reprogramarTurno(req, res, next)))

router.route('/:id/aceptar')
  .patch( verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => turnoController.aceptarTurno(req, res, next)))

router.route('/:id/realizar')
  .patch( verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => turnoController.realizarTurno(req, res, next)));

export default router;
