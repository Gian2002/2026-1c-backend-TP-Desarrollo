import express from 'express';
import PracticaController from '../controller/practicaController.js';

const practicaControler = PracticaController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route("/")
    .get(asyncHandler((req, res) => practicaControler.obtenerPracticas(req, res)))
    .post(asyncHandler((req, res) => practicaControler.crearPractica(req, res)));

router.route("/:id")
    .get(asyncHandler((req, res) => practicaControler.obtenerPracticaPorId(req, res)))
    .put(asyncHandler((req, res) => practicaControler.actualizarPracticaPorId(req, res)))
    .delete(asyncHandler((req, res) => practicaControler.eliminarPracticaPorId(req, res)));

// router.route("/codigo/:codigo")
//     .get(asyncHandler((req, res) => practicaControler.obtenerPracticaPorCodigo(req, res)))

export default router;