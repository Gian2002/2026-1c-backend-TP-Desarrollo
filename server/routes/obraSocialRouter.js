const express = require('express');
const ObraSocialController = require('../controller/obraSocialController');

const obraSocialController = ObraSocialController.instance();

const router = express.Router();
router.route("/")
    .get((req, res) => obraSocialController.obtenerObraSocial(req, res))
    .post((req, res) => obraSocialController.crearObraSocial(req, res));

router.route("/:id")
    .get((req, res) => obraSocialController.obtenerObraSocialPorId(req, res))
    .put((req, res) => obraSocialController.actualizarObraSocialPorId(req, res))
    .delete((req, res) => obraSocialController.eliminarObraSocialPorId(req, res));

module.exports = router;