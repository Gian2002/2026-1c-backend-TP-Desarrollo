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
  .put((req, res) => medicoController.actualizarDisponibilidadesPorMedicoId(req, res))
  .delete((req, res) => medicoController.eliminarDisponibilidadPorMedicoId(req, res))

router.route("/:id/turnos")
    .get(asyncHandler((req, res, next) => turnoController.obtenerTurnosPorMedico(req, res, next)))  
    
router.route('/:id/especialidades')
  .get((req, res) =>
      medicoController.obtenerEspecialidadesPorMedicoId(req, res))
  .post((req, res) =>
      medicoController.agregarEspecialidadPorMedicoId(req, res));

router.route('/:id/especialidades/:idEspecialidad')
    .delete((req, res) =>
        medicoController.eliminarEspecialidadPorMedicoId(req, res)
    );

router.route('/:id/practicas')
  .get((req, res) =>
      medicoController.obtenerPracticasPorMedicoId(req, res))
  .post((req, res) =>
      medicoController.agregarPracticaPorMedicoId(req, res));

router.route('/:id/practicas/:idPractica')
    .delete((req, res) =>
        medicoController.eliminarPracticaPorMedicoId(req, res)
    );


export default router;