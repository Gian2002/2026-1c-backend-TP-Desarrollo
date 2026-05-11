import { medicoService } from '../service/index.js';

class MedicoController {
  static _instance;
  
  constructor({
    medicoService: service = medicoService
  } = {}) {
    this.medicoService = service;
  }

  obtenerMedicos(req, res) {
    return this.medicoService.obtenerMedicos()
      .then(medicos => res.status(200).json(medicos));
  }

  obtenerMedicoPorId(req, res) {
    return this.medicoService.obtenerMedicoPorId(req.params.id)
      .then(medico => res.status(200).json(medico));
  }

  crearMedico(req, res) {
    return this.medicoService.crearMedico(req.body)
      .then(medico => res.status(201).json({
        message: `Medico con matricula ${medico.matricula} creado correctamente`,
        data: medico
      }));
  }

  actualizarMedicoPorId(req, res) {
    return this.medicoService.actualizarMedicoPorId(req.params.id, req.body)
      .then(medico => res.status(200).json({
        message: `Medico con matricula ${medico.matricula} actualizado correctamente`,
        data: medico
      }));
  }

  eliminarMedicoPorId(req, res) {
    return this.medicoService.eliminarMedicoPorId(req.params.id)
      .then(medico => res.status(200).json({
        message: `Medico con matricula ${medico.matricula} eliminado correctamente`,
        data: medico
      }));
  }

  obtenerDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.obtenerMedicoPorId(req.params.id)
      .then(medico => res.status(200).json(medico.disponibilidades));
  }

  agregarDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.agregarDisponibilidadesPorMedicoId(req.params.id, req.body)
      .then(medico => res.status(201).json({
        message: `Disponibilidad horaria agregada correctamente`,
        data: medico
      }));
  }

  actualizarDisponibilidadesPorMedicoId(req, res) {
    return this.medicoService.actualizarDisponibilidadesPorMedicoId(req.params.id, req.body)
      .then(medico => res.status(200).json({
          message: `Disponibilidades actualizadas correctamente`,
          data: medico
      }));
  }

  eliminarDisponibilidadPorMedicoId(req, res) {
    return this.medicoService.eliminarDisponibilidadPorMedicoId(req.params.id, req.body)
      .then(medico => res.status(200).json({
        message: `Disponibilidad eliminada correctamente`,
        data: medico
      }));
}

  obtenerEspecialidadesPorMedicoId(req, res) {
    return this.medicoService
        .obtenerEspecialidadesPorMedicoId(req.params.id)
        .then(especialidades =>
            res.status(200).json(especialidades)
        );
}

agregarEspecialidadPorMedicoId(req, res) {
    return this.medicoService
        .agregarEspecialidadPorMedicoId(
            req.params.id,
            req.body
        )
        .then(medico =>
            res.status(201).json({
                message: "Especialidad agregada correctamente al médico",
                data: medico
            })
        );
}

eliminarEspecialidadPorMedicoId(req, res) {

    return this.medicoService
        .eliminarEspecialidadPorMedicoId(
            req.params.id,
            req.params.idEspecialidad
        )
        .then(medico =>
            res.status(200).json({
                message: "Especialidad eliminada correctamente del médico",
                data: medico
            })
        );
}

obtenerPracticasPorMedicoId(req, res) {
    return this.medicoService
        .obtenerPracticasPorMedicoId(req.params.id)
        .then(practicas =>
            res.status(200).json(practicas)
        );
}

agregarPracticaPorMedicoId(req, res) {
    return this.medicoService
        .agregarPracticaPorMedicoId(
            req.params.id,
            req.body
        )
        .then(medico =>
            res.status(201).json({
                message: "Práctica agregada correctamente al médico",
                data: medico
            })
        );
}

eliminarPracticaPorMedicoId(req, res) {

    return this.medicoService
        .eliminarPracticaPorMedicoId(
            req.params.id,
            req.params.idPractica
        )
        .then(medico =>
            res.status(200).json({
                message: "Práctica eliminada correctamente del médico",
                data: medico
            })
        );
}

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoController;