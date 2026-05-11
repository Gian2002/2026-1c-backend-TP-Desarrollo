import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { usuarioController } from '../controller/index.js';

const router = express.Router();

router.route('/')
    .get(asyncHandler((req, res, next) => usuarioController.obtenerUsuarios(req, res, next)))
    .post(asyncHandler((req, res, next) => usuarioController.crearUsuario(req, res, next)));

router.route('/:id')
    .get(asyncHandler((req, res, next) => usuarioController.obtenerUsuarioPorId(req, res, next)))
    .put(asyncHandler((req, res, next) => usuarioController.actualizarUsuarioPorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => usuarioController.eliminarUsuarioPorId(req, res, next)));

export default router;