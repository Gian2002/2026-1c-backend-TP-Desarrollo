import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { medicoController } from '../controller/index.js';
import { turnoController } from '../controller/index.js';

const router = express.Router();

router.route('/')
  .get(asyncHandler((req, res, next) => medicoController.obtenerMedicos(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.crearMedico(req, res, next)))

router.route('/:id')
  .get(asyncHandler((req, res, next) => medicoController.obtenerMedicoPorId(req, res, next)))
  .put(asyncHandler((req, res, next) => medicoController.actualizarMedicoPorId(req, res, next)))
  .delete(asyncHandler((req, res, next) => medicoController.eliminarMedicoPorId(req, res, next)))

router.route('/:id/disponibilidades')
  .get(asyncHandler((req, res, next) => medicoController.obtenerDisponibilidadesPorMedicoId(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.agregarDisponibilidadesPorMedicoId(req, res, next)))

router.route("/:id/turnos")
    .get(asyncHandler((req, res, next) => turnoController.obtenerTurnosPorMedico(req, res, next)))  

export default router;