import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { medicoController } from '../controller/index.js';
import { turnoController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(verificarToken, asyncHandler((req, res, next) => medicoController.obtenerMedicos(req, res, next)))
  .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.crearMedico(req, res, next)));

router.route('/:id')
  .get(verificarToken, asyncHandler((req, res, next) => medicoController.obtenerMedicoPorId(req, res, next)))
  .put(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.actualizarMedicoPorId(req, res, next)))
  .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.eliminarMedicoPorId(req, res, next)));

router.route('/:id/disponibilidades')
  .get(verificarToken, asyncHandler((req, res, next) => medicoController.obtenerDisponibilidadesPorMedicoId(req, res, next)))
  .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.agregarDisponibilidadesPorMedicoId(req, res, next)))
  .put(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.actualizarDisponibilidadesPorMedicoId(req, res, next)));

router.route('/:id/disponibilidades/:idDisponibilidad')
  .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => 
    medicoController.eliminarDisponibilidadPorMedicoId(req, res, next)));

router.route("/:id/turnos")
    .get(verificarToken, verificarRol('medico', 'paciente'), asyncHandler((req, res, next) => turnoController.obtenerTurnosPorMedico(req, res, next)));  
    
router.route('/:id/especialidades')
  .get(verificarToken, asyncHandler((req, res, next) => medicoController.obtenerEspecialidadesPorMedicoId(req, res, next)))
  .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.agregarEspecialidadPorMedicoId(req, res, next)));

router.route('/:id/especialidades/:idEspecialidad')
    .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.eliminarEspecialidadPorMedicoId(req, res, next)));

router.route('/:id/practicas')
  .get(verificarToken, asyncHandler((req, res, next) => medicoController.obtenerPracticasPorMedicoId(req, res, next)))
  .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.agregarPracticaPorMedicoId(req, res, next)));

router.route('/:id/practicas/:idPractica')
    .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => medicoController.eliminarPracticaPorMedicoId(req, res, next)));


export default router;