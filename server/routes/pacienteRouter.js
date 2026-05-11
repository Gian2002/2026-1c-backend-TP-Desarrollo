import express from 'express';
import PacienteController from '../controller/pacienteController.js';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();
const pacienteController = PacienteController.instance();

const router = express.Router();

router.route("/")
    .get((req, res) => pacienteController.obtenerPacientes(req, res))
    .post((req, res) => pacienteController.crearPaciente(req, res));

router.route("/:id")
    .get((req, res) => pacienteController.obtenerPacientePorId(req, res))
    .put((req, res) => pacienteController.actualizarPacientePorId(req, res))
    .delete((req, res) => pacienteController.eliminarPacientePorId(req, res));

router.route("/:id/turnos")
    .get((req, res) => turnoController.obtenerTurnosPorPaciente(req, res))
    .post((req, res) => turnoController.reservarTurno(req, res));
    
export default router;