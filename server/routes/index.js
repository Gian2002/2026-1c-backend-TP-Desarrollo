const express = require('express');
const pacienteRouter = require('./pacienteRouter');
const obraSocialRouter = require('./obraSocialRouter');
const practicaRouter = require('./practicaRouter');
const planRouter = require('./planRouter');

const router = express.Router();

router.use('/pacientes', pacienteRouter);
router.use('/obrasSociales', obraSocialRouter);
router.use('/practicas', practicaRouter)
router.use('/planes', planRouter);

module.exports = router;