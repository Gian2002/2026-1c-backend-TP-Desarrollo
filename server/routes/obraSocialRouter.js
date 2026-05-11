import express from 'express';
import ObraSocialController from '../controller/obraSocialController.js';

const obraSocialController = ObraSocialController.instance();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

const router = express.Router();
router.route("/")
    .get(asyncHandler((req, res) => obraSocialController.obtenerObraSocial(req, res)))
    .post(asyncHandler((req, res) => obraSocialController.crearObraSocial(req, res)));

router.route("/:id")
    .get(asyncHandler((req, res) => obraSocialController.obtenerObraSocialPorId(req, res)))
    .put(asyncHandler((req, res) => obraSocialController.actualizarObraSocialPorId(req, res)))
    .delete(asyncHandler((req, res) => obraSocialController.eliminarObraSocialPorId(req, res)));

router.patch("/:id/planes", asyncHandler((req, res) =>
    obraSocialController.agregarPlanAObraSocial(req, res)
));

router.delete("/:id/planes", asyncHandler((req, res) =>
    obraSocialController.eliminarPlanDeObraSocial(req, res)
));
export default router;