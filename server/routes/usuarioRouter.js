import express from 'express';
import UsuarioController from '../controller/usuarioController.js';
import notificacionesRouter from './notificacionesRouter.js';

const usuarioController = UsuarioController.instance();

const router = express.Router();

router.route('/')
    .get((req, res) => usuarioController.obtenerUsuarios(req, res))
    .post((req, res) => usuarioController.crearUsuario(req, res));

router.route('/:id')
    .get((req, res) => usuarioController.obtenerUsuarioPorId(req, res))
    .put((req, res) => usuarioController.actualizarUsuarioPorId(req, res))
    .delete((req, res) => usuarioController.eliminarUsuarioPorId(req, res));

router.use('/:id', notificacionesRouter);

export default router;