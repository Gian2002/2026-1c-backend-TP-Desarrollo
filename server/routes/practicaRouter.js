import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { practicaController } from '../controller/index.js';

const router = express.Router();

router.route("/")
    .get(asyncHandler((req, res, next) => practicaController.obtenerPracticas(req, res, next)))
    .post(asyncHandler((req, res, next) => practicaController.crearPractica(req, res, next)));

router.route("/:id")
    .get(asyncHandler((req, res, next) => practicaController.obtenerPracticaPorId(req, res, next)))
    .put(asyncHandler((req, res, next) => practicaController.actualizarPracticaPorId(req, res, next)))
    .delete(asyncHandler((req, res, next) => practicaController.eliminarPracticaPorId(req, res, next)));

// router.route("/codigo/:codigo")
//     .get(asyncHandler((req, res, next) => practicaController.obtenerPracticaPorCodigo(req, res, next)))

export default router;