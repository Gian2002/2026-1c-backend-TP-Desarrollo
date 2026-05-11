import express from 'express';
import PlanController from '../controller/planController.js';

const planController = PlanController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route("/")
	.get(asyncHandler((req, res) => planController.obtenerPlanes(req, res)))
	.post(asyncHandler((req, res) => planController.crearPlan(req, res)));

router.route("/:id")
	.get(asyncHandler((req, res) => planController.obtenerPlanPorId(req, res)))
	.put(asyncHandler((req, res) => planController.actualizarPlanPorId(req, res)))
	.delete(asyncHandler((req, res) => planController.eliminarPlanPorId(req, res)));

// Rutas para coberturas prácticas
router.route('/:id/coberturas-practica')
	.get(asyncHandler((req, res) => planController.obtenerCoberturasPracticaPorPlanId(req, res)))
	.post(asyncHandler((req, res) => planController.agregarCoberturaPractica(req, res)));

router.route('/:id/coberturas-practica/:practicaId')
	.put(asyncHandler((req, res) => planController.actualizarCoberturaPractica(req, res)))
	.delete(asyncHandler((req, res) => planController.eliminarCoberturaPractica(req, res)));

// Rutas para coberturas especialidad
router.route('/:id/coberturas-especialidad')
	.get(asyncHandler((req, res) => planController.obtenerCoberturasEspecialidadPorPlanId(req, res)))
	.post(asyncHandler((req, res) => planController.agregarCoberturaEspecialidad(req, res)));

router.route('/:id/coberturas-especialidad/:especialidadId')
	.put(asyncHandler((req, res) => planController.actualizarCoberturaEspecialidad(req, res)))
	.delete(asyncHandler((req, res) => planController.eliminarCoberturaEspecialidad(req, res)));
export default router;