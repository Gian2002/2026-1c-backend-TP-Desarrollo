import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { especialidadController } from '../controller/index.js';

const router = express.Router();

router.route('/')
    .get(asyncHandler((req, res, next) => especialidadController.obtenerEspecialidades(req, res, next)))
    .post(asyncHandler((req, res, next) => especialidadController.crearEspecialidad(req, res, next)));

router.route('/:id')
    .get(asyncHandler((req, res, next) => especialidadController.obtenerEspecialidadPorId(req, res, next)))
    .put(asyncHandler((req, res, next) => especialidadController.actualizarEspecialidadPorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => especialidadController.eliminarEspecialidadPorId(req, res, next)));

// router.route('/nombre/:nombre')
//     .get(asyncHandler((req, res, next) => especialidadController.obtenerEspecialidadPorNombre(req, res, next)));
    
export default router;
