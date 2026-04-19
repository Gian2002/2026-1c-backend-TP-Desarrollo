const express = require('express');
const pacienteRouter = require('./pacienteRouter');
const obraSocialRouter = require('./obraSocialRouter');

const router = express.Router();

router.use('/pacientes', pacienteRouter);
router.use('/obrasSociales', obraSocialRouter);

module.exports = router;