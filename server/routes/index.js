import express from 'express';
import healthcheckRouter from './healthcheckRouter.js';
import pacienteRouter from './pacienteRouter.js';
import obraSocialRouter from './obraSocialRouter.js';
import practicaRouter from './practicaRouter.js';
import planRouter from './planRouter.js';
import sedeRouter from './sedesRouter.js';
import especialidadRouter from './especialidadRouter.js';
import medicoRouter from './medicoRouter.js';
import turnoRouter from './turnoRouter.js';
import usuarioRouter from './usuarioRouter.js';
const router = express.Router();
import { swaggerRouter } from './swaggerRouter.js';

router.use('/healthcheck', healthcheckRouter);
router.use('/pacientes', pacienteRouter);
router.use('/obrasSociales', obraSocialRouter);
router.use('/practicas', practicaRouter);
router.use('/planes', planRouter);
router.use('/sedes', sedeRouter);
router.use('/especialidades', especialidadRouter);
router.use('/medicos', medicoRouter);
router.use('/turnos', turnoRouter);
router.use('/usuarios', usuarioRouter);
router.use(swaggerRouter());

export default router;