import express from 'express';
import PacienteController from '../controller/pacienteController.js';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();
const pacienteController = PacienteController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route("/")
    .get(asyncHandler((req, res) => pacienteController.obtenerPacientes(req, res)))
    .post(asyncHandler((req, res) => pacienteController.crearPaciente(req, res)));

router.route("/:id")
    .get(asyncHandler((req, res) => pacienteController.obtenerPacientePorId(req, res)))
    .put(asyncHandler((req, res) => pacienteController.actualizarPacientePorId(req, res)))
    .delete((req, res) => pacienteController.eliminarPacientePorId(req, res));

router.route("/:id/turnos")
    .get(asyncHandler((req, res) => turnoController.obtenerTurnosPorPaciente(req, res)));
    
export default router;