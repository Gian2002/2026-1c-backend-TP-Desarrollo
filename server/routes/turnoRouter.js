import express from 'express';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();

const router = express.Router();

router.route('/')
  .get((req, res) => turnoController.obtenerTurnos(req, res))
  .post((req, res) => turnoController.crearTurno(req, res))

router.route('/disponibles')
  .get((req, res) => turnoController.buscarTurnosDisponibles(req, res))

router.route('/:id')
  .get((req, res) => turnoController.obtenerTurnoPorId(req, res))
  .put((req, res) => turnoController.actualizarTurnoPorId(req, res))
  .delete((req, res) => turnoController.eliminarTurnoPorId(req, res))  

router.route('/:id/cancelar')
  .patch((req, res) => turnoController.cancelarTurno(req, res))

router.route('/:id/reprogramar')
  .patch((req, res) => turnoController.reprogramarTurno(req, res))

router.route('/:id/realizar')
  .patch((req, res) =>
      turnoController.realizarTurno(req, res))

export default router;