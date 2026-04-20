import express from 'express';
import ObraSocialController from '../controller/obraSocialController.js';

const obraSocialController = ObraSocialController.instance();

const router = express.Router();
router.route("/")
    .get((req, res) => obraSocialController.obtenerObraSocial(req, res))
    .post((req, res) => obraSocialController.crearObraSocial(req, res));

router.route("/:id")
    .get((req, res) => obraSocialController.obtenerObraSocialPorId(req, res))
    .put((req, res) => obraSocialController.actualizarObraSocialPorId(req, res))
    .delete((req, res) => obraSocialController.eliminarObraSocialPorId(req, res));

export default router;