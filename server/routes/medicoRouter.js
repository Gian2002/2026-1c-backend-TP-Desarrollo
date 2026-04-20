const express = require('express');
const MedicoController = require('../controller/medicoController');

const medicoController = MedicoController.instance();

const router = express.Router();

router.route('/')
  .get((req, res) => medicoController.obtenerMedicos(req, res))
  .post((req, res) => medicoController.crearMedico(req, res))

router.route('/:id')
  .get((req, res) => medicoController.obtenerMedicoPorId(req, res))
  .put((req, res) => medicoController.actualizarMedicoPorId(req, res))
  .delete((req, res) => medicoController.eliminarMedicoPorId(req, res))

module.exports = router;