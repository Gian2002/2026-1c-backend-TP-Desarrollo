import express from 'express';
import MedicoController from '../controller/medicoController.js';
import TurnoController from '../controller/turnoController.js';

const turnoController = TurnoController.instance();
const medicoController = MedicoController.instance();

const router = express.Router();

router.route('/')
  .get((req, res) => medicoController.obtenerMedicos(req, res))
  .post((req, res) => medicoController.crearMedico(req, res))

router.route('/:id')
  .get((req, res) => medicoController.obtenerMedicoPorId(req, res))
  .put((req, res) => medicoController.actualizarMedicoPorId(req, res))
  .delete((req, res) => medicoController.eliminarMedicoPorId(req, res))

router.route('/:id/disponibilidades')
  .get((req, res) => medicoController.obtenerDisponibilidadesPorMedicoId(req, res))
  .post((req, res) => medicoController.agregarDisponibilidadesPorMedicoId(req, res))
  .put((req, res) => medicoController.actualizarDisponibilidadesPorMedicoId(req, res))
  .delete((req, res) => medicoController.eliminarDisponibilidadPorMedicoId(req, res))

router.route("/:id/turnos")
    .get((req, res) =>
        turnoController.obtenerTurnosPorMedico(req, res)) 
    
router.route('/:id/especialidades')
  .get((req, res) =>
      medicoController.obtenerEspecialidadesPorMedicoId(req, res))
  .post((req, res) =>
      medicoController.agregarEspecialidadPorMedicoId(req, res));

router.route('/:id/especialidades/:idEspecialidad')
    .delete((req, res) =>
        medicoController.eliminarEspecialidadPorMedicoId(req, res)
    );

router.route('/:id/practicas')
  .get((req, res) =>
      medicoController.obtenerPracticasPorMedicoId(req, res))
  .post((req, res) =>
      medicoController.agregarPracticaPorMedicoId(req, res));

router.route('/:id/practicas/:idPractica')
    .delete((req, res) =>
        medicoController.eliminarPracticaPorMedicoId(req, res)
    );

export default router;