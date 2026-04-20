const express = require('express');
const pacienteRouter = require('./pacienteRouter');
const obraSocialRouter = require('./obraSocialRouter');
const practicaRouter = require('./practicaRouter');

const router = express.Router();

router.use('/pacientes', pacienteRouter);
router.use('/obrasSociales', obraSocialRouter);
router.use('/practicas', practicaRouter)

module.exports = router;