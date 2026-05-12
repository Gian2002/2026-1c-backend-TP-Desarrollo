import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import UsuarioController from '../controller/usuarioController.js';
import notificacionesRouter from './notificacionesRouter.js';

const usuarioController = UsuarioController.instance();

const router = express.Router();

router.route('/')
    .get(asyncHandler((req, res, next) => usuarioController.obtenerUsuarios(req, res, next)))
    .post(asyncHandler((req, res, next) => usuarioController.crearUsuario(req, res, next)));

router.route('/:id')
    .get(asyncHandler((req, res, next) => usuarioController.obtenerUsuarioPorId(req, res, next)))
    .put(asyncHandler((req, res, next) => usuarioController.actualizarUsuarioPorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => usuarioController.eliminarUsuarioPorId(req, res, next)));

router.use('/:id', notificacionesRouter);

export default router;