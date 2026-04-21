import express from 'express';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();

const router = express.Router();

router.route('/')
  .get((req, res) => turnoController.obtenerTurnos(req, res))
  .post((req, res) => turnoController.crearTurno(req, res))
  
router.route('/:id')
  .get((req, res) => turnoController.obtenerTurnoPorId(req, res))
  .delete((req, res) => turnoController.eliminarTurnoPorId(req, res))  


  // revisar si agrego un put o patch, ya que cuando se da de baja un turno el estado de un horario cambia,
  // el turno pasa de estar ocupado a libre

router.route('/:id/cancelar')
  .patch((req, res) => turnoController.cancelarTurnoPorId(req, res))



export default router;