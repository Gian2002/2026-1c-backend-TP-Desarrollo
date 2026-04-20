const { Medico } = require('../domain/models/Medico');
const MedicoService = require('../service/medicoService');

class MedicoController {
  constructor({
    medicoService = MedicoService.instance()
  } = {}) {
    this.medicoService = medicoService;
  }

  obtenerMedicos(req, res) {
    return this.medicoService.obtenerMedicos()
      .then(medicos => res.status(200).json({}));
  }

  obtenerMedicoPorId(req, res) {
    return this.medicoService.obtenerMedicoPorId(req.params.id)
      .then(medico => res.status(200).json({}));
  }

  crearMedico(req, res) {
    return this.medicoService.crearMedico(req.body)
      .then(medico => res.status(201).json({}));
  }

  actualizarMedico(req, res) {
    return this.medicoService.actualizarMedico(req.params.id, req.body)
      .then(medico => res.status(200).json({}));
  }

  eliminarMedico(req, res) {
    return this.medicoService.eliminarMedico(req.params.id)
      .then(() => res.status(204).send());
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

module.exports = MedicoController;