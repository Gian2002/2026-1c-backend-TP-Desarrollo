import express from 'express';
import MedicoController from '../controller/medicoController.js';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();
const medicoController = MedicoController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route('/')
  .get(asyncHandler((req, res) => medicoController.obtenerMedicos(req, res)))
  .post(asyncHandler((req, res) => medicoController.crearMedico(req, res)))

router.route('/:id')
  .get(asyncHandler((req, res) => medicoController.obtenerMedicoPorId(req, res)))
  .put(asyncHandler((req, res) => medicoController.actualizarMedicoPorId(req, res)))
  .delete(asyncHandler((req, res) => medicoController.eliminarMedicoPorId(req, res)))

router.route('/:id/disponibilidades')
  .get(asyncHandler((req, res) => medicoController.obtenerDisponibilidadesPorMedicoId(req, res)))
  .post(asyncHandler((req, res) => medicoController.agregarDisponibilidadesPorMedicoId(req, res)))

router.route("/:id/turnos")
    .get(asyncHandler((req, res) =>
        turnoController.obtenerTurnosPorMedico(req, res)))  

export default router;