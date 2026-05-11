import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { planController } from '../controller/index.js';

const router = express.Router();

router.route("/")
	.get(asyncHandler((req, res, next) => planController.obtenerPlanes(req, res, next)))
	.post(asyncHandler((req, res, next) => planController.crearPlan(req, res, next)));

router.route("/:id")
	.get(asyncHandler((req, res, next) => planController.obtenerPlanPorId(req, res, next)))
	.put(asyncHandler((req, res, next) => planController.actualizarPlanPorId(req, res, next)))
	.delete(asyncHandler((req, res, next) => planController.eliminarPlanPorId(req, res, next)));

// Rutas para coberturas prácticas
router.route('/:id/coberturas-practica')
	.get(asyncHandler((req, res, next) => planController.obtenerCoberturasPracticaPorPlanId(req, res, next)))
	.post(asyncHandler((req, res, next) => planController.agregarCoberturaPractica(req, res, next)));

router.route('/:id/coberturas-practica/:practicaId')
	.put(asyncHandler((req, res, next) => planController.actualizarCoberturaPractica(req, res, next)))
	.delete(asyncHandler((req, res, next) => planController.eliminarCoberturaPractica(req, res, next)));

// Rutas para coberturas especialidad
router.route('/:id/coberturas-especialidad')
	.get(asyncHandler((req, res, next) => planController.obtenerCoberturasEspecialidadPorPlanId(req, res, next)))
	.post(asyncHandler((req, res, next) => planController.agregarCoberturaEspecialidad(req, res, next)));

router.route('/:id/coberturas-especialidad/:especialidadId')
	.put(asyncHandler((req, res, next) => planController.actualizarCoberturaEspecialidad(req, res, next)))
	.delete(asyncHandler((req, res, next) => planController.eliminarCoberturaEspecialidad(req, res, next)));
export default router;