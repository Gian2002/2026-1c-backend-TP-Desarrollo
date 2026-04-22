import express from 'express';
import PracticaController from '../controller/practicaController.js';

const practicaControler = PracticaController.instance();

const router = express.Router();

router.route("/")
    .get((req, res) => practicaControler.obtenerPracticas(req, res))
    .post((req, res) => practicaControler.crearPractica(req, res));

router.route("/:id")
    .get((req, res) => practicaControler.obtenerPracticaPorId(req, res))
    .put((req, res) => practicaControler.actualizarPracticaPorId(req, res))
    .delete((req, res) => practicaControler.eliminarPracticaPorId(req, res));

// router.route("/codigo/:codigo")
//     .get((req, res) => practicaControler.obtenerPracticaPorCodigo(req, res))

export default router;