import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { obraSocialController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route("/")
    .get(verificarToken, asyncHandler((req, res, next) => obraSocialController.obtenerObrasSociales(req, res, next)))
    .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => obraSocialController.crearObraSocial(req, res, next)));

router.route("/:id")
    .get(verificarToken, asyncHandler((req, res, next) => obraSocialController.obtenerObraSocialPorId(req, res, next)))
    .put(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => obraSocialController.actualizarObraSocialPorId(req, res, next)))
    .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => obraSocialController.eliminarObraSocialPorId(req, res, next)));

router.patch("/:id/planes", verificarToken, verificarRol('medico'), asyncHandler((req, res, next) =>
    obraSocialController.agregarPlanAObraSocial(req, res, next)
));

router.delete("/:id/planes", verificarToken, verificarRol('medico'), asyncHandler((req, res, next) =>
    obraSocialController.eliminarPlanDeObraSocial(req, res, next)
));

export default router;