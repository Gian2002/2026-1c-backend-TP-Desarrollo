const express = require('express');
const pacienteRouter = require('./pacienteRouter');
const obraSocialRouter = require('./obraSocialRouter');
const practicaRouter = require('./practicaRouter');
const medicoRouter = require('./medicoRouter');

const router = express.Router();

router.use('/pacientes', pacienteRouter);
router.use('/obrasSociales', obraSocialRouter);
router.use('/practicas', practicaRouter)
router.use('/medicos', medicoRouter);
router.use('/sedes', medicoRouter);

module.exports = router;