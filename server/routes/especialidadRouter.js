import express from 'express';
import EspecialidadController from '../controller/especialidadController.js';

const especialidadController = EspecialidadController.instance();
const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route('/')
    .get(asyncHandler((req, res) => especialidadController.obtenerEspecialidades(req, res)))
    .post(asyncHandler((req, res) => especialidadController.crearEspecialidad(req, res)));

router.route('/:id')
    .get(asyncHandler((req, res) => especialidadController.obtenerEspecialidadPorId(req, res)))
    .put(asyncHandler((req, res) => especialidadController.actualizarEspecialidadPorId(req, res)))
    .delete(asyncHandler((req, res) => especialidadController.eliminarEspecialidadPorId(req, res)));

// router.route('/nombre/:nombre')
//     .get(asyncHandler((req, res) => especialidadController.obtenerEspecialidadPorNombre(req, res)));
    
export default router;
