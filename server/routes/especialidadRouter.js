import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { especialidadController } from '../controller/index.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.route('/')
    .get(verificarToken, asyncHandler((req, res, next) => especialidadController.obtenerEspecialidades(req, res, next)))
    .post(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => especialidadController.crearEspecialidad(req, res, next)));

router.route('/:id')
    .get(verificarToken, asyncHandler((req, res, next) => especialidadController.obtenerEspecialidadPorId(req, res, next)))
    .put(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => especialidadController.actualizarEspecialidadPorId(req, res, next)))
    .delete(verificarToken, verificarRol('medico'), asyncHandler((req, res, next) => especialidadController.eliminarEspecialidadPorId(req, res, next)));

// router.route('/nombre/:nombre')
//     .get(asyncHandler((req, res, next) => especialidadController.obtenerEspecialidadPorNombre(req, res, next)));
    
export default router;
