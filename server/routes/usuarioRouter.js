import express from 'express';
import UsuarioController from '../controller/usuarioController.js';

const usuarioController = UsuarioController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route('/')
    .get(asyncHandler((req, res) => usuarioController.obtenerUsuarios(req, res)))
    .post(asyncHandler((req, res) => usuarioController.crearUsuario(req, res)));

router.route('/:id')
    .get(asyncHandler((req, res) => usuarioController.obtenerUsuarioPorId(req, res)))
    .put(asyncHandler((req, res) => usuarioController.actualizarUsuarioPorId(req, res)))
    .delete(asyncHandler((req, res) => usuarioController.eliminarUsuarioPorId(req, res)));

export default router;