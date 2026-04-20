const express = require('express');
const PracticaController = require('../controller/practicaController');

const practicaControler = PracticaController.instance();

const router = express.Router();

router.route("/")
    .get((req, res) => practicaControler.obtenerPracticas(req, res))
    .post((req, res) => practicaControler.crearPractica(req, res));

router.route("/:id")
    .get((req, res) => practicaControler.obtenerPracticaPorId(req, res))
    .put((req, res) => practicaControler.actualizarPracticaPorId(req, res))
    .delete((req, res) => practicaControler.eliminarPracticaPorId(req, res));

router.route("/codigo/:codigo")
    .get((req, res) => practicaControler.obtenerPracticaPorCodigo(req, res))

module.exports = router;