import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { medicoController } from '../controller/index.js';
import { turnoController } from '../controller/index.js';

const router = express.Router();

router.route('/')
  .get(asyncHandler((req, res, next) => medicoController.obtenerMedicos(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.crearMedico(req, res, next)));

router.route('/:id')
  .get(asyncHandler((req, res, next) => medicoController.obtenerMedicoPorId(req, res, next)))
  .put(asyncHandler((req, res, next) => medicoController.actualizarMedicoPorId(req, res, next)))
  .delete(asyncHandler((req, res, next) => medicoController.eliminarMedicoPorId(req, res, next)));

router.route('/:id/disponibilidades')
  .get(asyncHandler((req, res, next) => medicoController.obtenerDisponibilidadesPorMedicoId(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.agregarDisponibilidadesPorMedicoId(req, res, next)))
  .put(asyncHandler((req, res, next) => medicoController.actualizarDisponibilidadesPorMedicoId(req, res, next)))
  .delete(asyncHandler((req, res, next) => medicoController.eliminarDisponibilidadPorMedicoId(req, res, next)));

router.route("/:id/turnos")
    .get(asyncHandler((req, res, next) => turnoController.obtenerTurnosPorMedico(req, res, next)));  
    
router.route('/:id/especialidades')
  .get(asyncHandler((req, res, next) => medicoController.obtenerEspecialidadesPorMedicoId(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.agregarEspecialidadPorMedicoId(req, res, next)));

router.route('/:id/especialidades/:idEspecialidad')
    .delete(asyncHandler((req, res, next) => medicoController.eliminarEspecialidadPorMedicoId(req, res, next)));

router.route('/:id/practicas')
  .get(asyncHandler((req, res, next) => medicoController.obtenerPracticasPorMedicoId(req, res, next)))
  .post(asyncHandler((req, res, next) => medicoController.agregarPracticaPorMedicoId(req, res, next)));

router.route('/:id/practicas/:idPractica')
    .delete(asyncHandler((req, res, next) => medicoController.eliminarPracticaPorMedicoId(req, res, next)));


export default router;