import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { pacienteController } from '../controller/index.js';
import { turnoController } from '../controller/index.js';

const router = express.Router();

router.route("/")
    .get(asyncHandler((req, res, next) => pacienteController.obtenerPacientes(req, res, next)))
    .post(asyncHandler((req, res, next) => pacienteController.crearPaciente(req, res, next)));

router.route("/:id")
    .get(asyncHandler((req, res, next) => pacienteController.obtenerPacientePorId(req, res, next)))
    .put(asyncHandler((req, res, next) => pacienteController.actualizarPacientePorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => pacienteController.eliminarPacientePorId(req, res, next)));

router.route("/:id/turnos")
    .get(asyncHandler((req, res, next) => turnoController.obtenerTurnosPorPaciente(req, res, next)));
    
export default router;