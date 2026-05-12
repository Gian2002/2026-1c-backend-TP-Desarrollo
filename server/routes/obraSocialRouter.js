import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { obraSocialController } from '../controller/index.js';

const router = express.Router();

router.route("/")
    .get(asyncHandler((req, res, next) => obraSocialController.obtenerObrasSociales(req, res, next)))
    .post(asyncHandler((req, res, next) => obraSocialController.crearObraSocial(req, res, next)));

router.route("/:id")
    .get(asyncHandler((req, res, next) => obraSocialController.obtenerObraSocialPorId(req, res, next)))
    .put(asyncHandler((req, res, next) => obraSocialController.actualizarObraSocialPorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => obraSocialController.eliminarObraSocialPorId(req, res, next)));

router.patch("/:id/planes", asyncHandler((req, res, next) =>
    obraSocialController.agregarPlanAObraSocial(req, res, next)
));

router.delete("/:id/planes", asyncHandler((req, res, next) =>
    obraSocialController.eliminarPlanDeObraSocial(req, res, next)
));
export default router;