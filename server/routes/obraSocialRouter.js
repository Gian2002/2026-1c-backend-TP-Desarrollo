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

router.patch("/:id/planes", (req, res) =>
    obraSocialController.agregarPlanAObraSocial(req, res)
);

router.delete("/:id/planes/:planId", (req, res) =>
    obraSocialController.eliminarPlanDeObraSocial(req, res)
);
export default router;