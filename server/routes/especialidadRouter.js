import express from 'express';
import EspecialidadController from '../controller/especialidadController.js';

const especialidadController = EspecialidadController.instance();
const router = express.Router();

router.route('/')
    .get((req, res) => especialidadController.obtenerEspecialidades(req, res))
    .post((req, res) => especialidadController.crearEspecialidad(req, res));

router.route('/:id')
    .get((req, res) => especialidadController.obtenerEspecialidadPorId(req, res))
    .put((req, res) => especialidadController.actualizarEspecialidadPorId(req, res))
    .delete((req, res) => especialidadController.eliminarEspecialidadPorId(req, res));

// router.route('/nombre/:nombre')
//     .get((req, res) => especialidadController.obtenerEspecialidadPorNombre(req, res));
    
export default router;
