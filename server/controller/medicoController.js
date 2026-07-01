import { medicoService } from '../service/index.js';
import {medicoDTO} from '../dtos/medicoDTO.js';
import {disponibilidadDTO} from '../dtos/disponibilidadDTO.js';
import {especialidadEmbebidaDTO} from '../dtos/especialidadDTO.js';
import {practicaEmbebidaDTO} from '../dtos/practicaDTO.js';

class MedicoController {
  static _instance;
  
  constructor({
    medicoService: service = medicoService
  } = {}) {
    this.medicoService = service;
  }

  obtenerMedicos(req, res) {
    return this.medicoService.obtenerMedicos()
      .then(medicos => res.status(200).json(medicos.map(medicoDTO)));
  }

  obtenerMedicoPorId(req, res) {
    return this.medicoService.obtenerMedicoPorId(req.params.id)
      .then(medico => res.status(200).json(medicoDTO(medico)));
  }

  crearMedico(req, res) {
    return this.medicoService.crearMedico(req.body)
      .then(medico => res.status(201).json({
        message: `Medico con matricula ${medico.matricula} creado correctamente`,
        data: medicoDTO(medico)
      }));
  }

  actualizarMedicoPorId(req, res) {
    return this.medicoService.actualizarMedicoPorId(req.params.id, req.body, req.user)
      .then(medico => res.status(200).json({
        message: `Medico con matricula ${medico.matricula} actualizado correctamente`,
        data: medicoDTO(medico)
      }));
  }

  eliminarMedicoPorId(req, res) {
    return this.medicoService.eliminarMedicoPorId(req.params.id)
      .then(medico => res.status(200).json({
        message: `Medico con matricula ${medico.matricula} eliminado correctamente`,
        data: medicoDTO(medico)
      }));
  }

  obtenerDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.obtenerMedicoPorId(req.params.id)
      .then(medico => res.status(200).json(medico.disponibilidades.map(disponibilidadDTO)));
  }

  agregarDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.agregarDisponibilidadesPorMedicoId(req.params.id, req.body, req.user)
      .then(medico => res.status(201).json({
        message: `Disponibilidad horaria agregada correctamente`,
        data: medicoDTO(medico)
      }));
  }

  actualizarDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.actualizarDisponibilidadesPorMedicoId(req.params.id, req.body, req.user)
      .then(medico => res.status(200).json({
          message: `Disponibilidades actualizadas correctamente`,
          data: medicoDTO(medico)
      }));
  }

  eliminarDisponibilidadPorMedicoId(req, res) {
  return this.medicoService.eliminarDisponibilidadPorMedicoId(
    req.params.id,
    req.params.idDisponibilidad,
    req.user)
    .then(medico => res.status(200).json({
      message: 'Disponibilidad eliminada correctamente',
      data: medicoDTO(medico)
    }));
  }

  obtenerEspecialidadesPorMedicoId(req, res) {
    return this.medicoService
        .obtenerEspecialidadesPorMedicoId(req.params.id)
        .then(especialidades =>
            res.status(200).json(especialidades.map(especialidadEmbebidaDTO))
        );
  }

agregarEspecialidadPorMedicoId(req, res) {
    return this.medicoService
        .agregarEspecialidadPorMedicoId(
            req.params.id,
            req.body,
            req.user
        )
        .then(medico =>
            res.status(201).json({
                message: "Especialidad agregada correctamente al médico",
                data: medicoDTO(medico)
            })
        );
}

eliminarEspecialidadPorMedicoId(req, res) {

    return this.medicoService
        .eliminarEspecialidadPorMedicoId(
            req.params.id,
            req.params.idEspecialidad,
            req.user
        )
        .then(medico =>
            res.status(200).json({
                message: "Especialidad eliminada correctamente del médico",
                data: medicoDTO(medico)
            })
        );
}

obtenerPracticasPorMedicoId(req, res) {
    return this.medicoService
        .obtenerPracticasPorMedicoId(req.params.id)
        .then(practicas =>
            res.status(200).json(practicas.map(practicaEmbebidaDTO))
        );
}

agregarPracticaPorMedicoId(req, res) {
    return this.medicoService
        .agregarPracticaPorMedicoId(
            req.params.id,
            req.body,
            req.user
        )
        .then(medico =>
            res.status(201).json({
                message: "Práctica agregada correctamente al médico",
                data: medicoDTO(medico)
            })
        );
}

eliminarPracticaPorMedicoId(req, res) {

    return this.medicoService
        .eliminarPracticaPorMedicoId(
            req.params.id,
            req.params.idPractica,
            req.user
        )
        .then(medico =>
            res.status(200).json({
                message: "Práctica eliminada correctamente del médico",
                data: medicoDTO(medico)
            })
        );
}

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoController;