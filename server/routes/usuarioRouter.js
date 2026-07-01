import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import UsuarioController from '../controller/usuarioController.js';
import notificacionesRouter from './notificacionesRouter.js';
import verificarToken, { verificarRol } from '../middlewares/authMiddleware.js';

const usuarioController = UsuarioController.instance();

const router = express.Router();

router.post('/login', asyncHandler((req, res, next) => usuarioController.login(req, res, next)));

router.route('/')
    .get(verificarToken, verificarRol('admin'), asyncHandler((req, res, next) => usuarioController.obtenerUsuarios(req, res, next)))
    .post(asyncHandler((req, res, next) => usuarioController.crearUsuario(req, res, next)));

router.route('/:id/perfil')
    .get(verificarToken, asyncHandler((req, res, next) => usuarioController.obtenerPerfilPorUsuario(req, res, next)));

router.route('/:id')
    .get(verificarToken, asyncHandler((req, res, next) => usuarioController.obtenerUsuarioPorId(req, res, next)))
    .put(verificarToken, asyncHandler((req, res, next) => usuarioController.actualizarUsuarioPorId(req, res, next)))
    .delete(verificarToken, verificarRol('admin'), asyncHandler((req, res, next) => usuarioController.eliminarUsuarioPorId(req, res, next)));

router.use('/:id', notificacionesRouter);

export default router;
