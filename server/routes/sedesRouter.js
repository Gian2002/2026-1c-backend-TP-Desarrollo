import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { sedeController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route("/")
  .get(verificarToken, asyncHandler((req, res, next) => sedeController.obtenerSedes(req, res, next)))
  .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => sedeController.crearSede(req, res, next)));

router.route("/:id")
  .get(verificarToken, asyncHandler((req, res, next) => sedeController.obtenerSedePorId(req, res, next)))
  .put(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => sedeController.actualizarSedePorId(req, res, next)))
  .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => sedeController.eliminarSedePorId(req, res, next)));

// router.route('/nombre/:nombre')
//   .get(asyncHandler((req, res, next) => sedeController.obtenerSedePorNombre(req, res, next)));

export default router;