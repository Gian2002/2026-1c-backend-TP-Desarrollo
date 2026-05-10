import express from 'express';
import SedeController from '../controller/sedeController.js';

const sedeController = SedeController.instance();

const router = express.Router();

router.route("/")
  .get((req, res) => sedeController.obtenerSedes(req, res))
  .post((req, res) => sedeController.crearSede(req, res));

router.route("/:id")
  .get((req, res) => sedeController.obtenerSedePorId(req, res))
  .put((req, res) => sedeController.actualizarSedePorId(req, res))
  .delete((req, res) => sedeController.eliminarSedePorId(req, res));

// router.route('/nombre/:nombre')
//   .get((req, res) => sedeController.obtenerSedePorNombre(req, res));

export default router;