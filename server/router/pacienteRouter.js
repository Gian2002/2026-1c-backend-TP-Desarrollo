const express = require('express');
const PacienteController = require('../controller/pacienteController');

const pacienteController = PacienteController.instance();

const router = express.Router();

router.route("/paciente")
.get((req,res) => pacienteController.obtenerPacientes(req, res))
.post((req,res) => pacienteController.crearPaciente(req,res));

router.route("paciente/:id")
.get((req,res) => pacienteController.obtenerPacientePorId(req, res))
.put((req,res) => pacienteController.actualizarPacientePorId(req,res))
.delete((req, res) => pacienteController.eliminarPacientePorId(req, res));