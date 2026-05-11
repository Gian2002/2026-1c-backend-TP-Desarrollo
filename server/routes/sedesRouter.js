import express from 'express';
import SedeController from '../controller/sedeController.js';

const sedeController = SedeController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route("/")
  .get(asyncHandler((req, res) => sedeController.obtenerSedes(req, res)))
  .post(asyncHandler((req, res) => sedeController.crearSede(req, res)));

router.route("/:id")
  .get(asyncHandler((req, res) => sedeController.obtenerSedePorId(req, res)))
  .put(asyncHandler((req, res) => sedeController.actualizarSedePorId(req, res)))
  .delete(asyncHandler((req, res) => sedeController.eliminarSedePorId(req, res)));

// router.route('/nombre/:nombre')
//   .get(asyncHandler((req, res) => sedeController.obtenerSedePorNombre(req, res)));

export default router;