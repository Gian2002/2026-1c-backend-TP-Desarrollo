import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { pacienteController } from '../controller/index.js';
import { turnoController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route("/")
    .get(verificarToken, verificarRol('medico', 'paciente'), asyncHandler((req, res, next) => pacienteController.obtenerPacientes(req, res, next)))
    .post(verificarToken, asyncHandler((req, res, next) => pacienteController.crearPaciente(req, res, next)));

router.route("/:id")
    .get(verificarToken, verificarRol('medico', 'paciente'), asyncHandler((req, res, next) => pacienteController.obtenerPacientePorId(req, res, next)))
    .put(verificarToken, verificarRol('paciente'), asyncHandler((req, res, next) => pacienteController.actualizarPacientePorId(req, res, next)))
    .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => pacienteController.eliminarPacientePorId(req, res, next)));

router.route("/:id/turnos")
    .get(verificarToken, verificarRol('medico', 'paciente'), asyncHandler((req, res, next) => turnoController.obtenerTurnosPorPaciente(req, res, next)));
    
export default router;