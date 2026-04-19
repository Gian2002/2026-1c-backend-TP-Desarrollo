import express from 'express';
import { MedicoController } from '../controllers/MedicoController.js'; // revisar aca si hay que agregar las demas rutas

const medicoController = new MedicoController();
const router = express.Router();

router.route('/')
  .get((req, res) => medicoController.getMedicos(req, res))
  .post((req, res) => medicoController.createMedico(req, res))

router.route('/:id')
  .get((req, res) => medicoController.getMedico(req, res))
  .put((req, res) => medicoController.updateMedico(req, res))
  .delete((req, res) => medicoController.deleteMedico(req, res))

export default router;