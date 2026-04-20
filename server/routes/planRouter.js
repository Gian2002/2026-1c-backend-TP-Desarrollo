import express from 'express';
import PlanController from '../controller/planController.js';

const planController = PlanController.instance();

const router = express.Router();

router.route("/")
	.get((req, res) => planController.obtenerPlanes(req, res))
	.post((req, res) => planController.crearPlan(req, res));

router.route("/:id")
	.get((req, res) => planController.obtenerPlanPorId(req, res))
	.put((req, res) => planController.actualizarPlanPorId(req, res))
	.delete((req, res) => planController.eliminarPlanPorId(req, res));

// Rutas para coberturas prácticas
router.route('/:id/coberturas-practica')
	.get((req, res) => planController.obtenerCoberturasPracticaPorPlanId(req, res))
	.post((req, res) => planController.agregarCoberturaPractica(req, res));

router.route('/:id/coberturas-practica/:practicaId')
	.put((req, res) => planController.actualizarCoberturaPractica(req, res))
	.delete((req, res) => planController.eliminarCoberturaPractica(req, res));

export default router;