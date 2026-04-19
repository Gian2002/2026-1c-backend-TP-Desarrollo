const express = require('express');
const pacienteRouter = require('./pacienteRouter');

const router = express.Router();

router.use('/pacientes', pacienteRouter);

module.exports = router;