const express = require('express');
const SedeController = require('../controller/pacienteController');

const sedeController = SedeController.instance();

const router = express.Router();

router.route("/")
  .get((req, res) => sedeController.obtenerSedes(req, res))
  .post((req, res) => sedeController.crearSede(req, res));

router.route("/:id")
  .get((req, res) => sedeController.obtenerSedePorId(req, res))
  .put((req, res) => sedeController.actualizarSedePorId(req, res))
  .delete((req, res) => sedeController.eliminarSedePorId(req, res));

module.exports = router;