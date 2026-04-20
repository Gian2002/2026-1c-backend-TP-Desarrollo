const MedicosRepository = require('../repositories/MedicosRepository');

const {
  ErrorMedicoCamposFaltantes,
  ErrorMedicoYaExiste,
  ErrorMedicoNoEncontrado
} = require('../errors/medicoErrors');

class MedicoService {
  constructor({
    medicosRepository = new MedicosRepository()
  } = {}) {
    this.medicosRepository = medicosRepository;
  }

  obtenerMedicos(){
    return this.medicosRepository.obtenerTodos();
  }

  obtenerMedicoPorId(id){
    return this.medicosRepository.buscarPorId(id).then(medico => this.validarExistencia(id, medico));
  }

  crearMedico(medico){
    if(!medico || !medico.id || !medico.usuario || !medico.matricula || !medico.nombre){
      return Promise.reject(new ErrorMedicoCamposFaltantes(medico))
    }

    return this.medicosRepository.buscarPorMatricula(medico.matricula)
      .then(medicoExistente => {
      if(medicoExistente){
        throw new ErrorMedicoYaExiste(medico.matricula);
      }

      return this.medicosRepository.crear(medico);
    });
  }

  actualizarMedicoPorId(id, medico){
    return this.medicosRepository.actualizarPorId(id, medico)
      .then(medico => this.validarExistencia(id, medico))
  }

  eliminarMedicoPorId(id) {
        return this.medicosRepository.buscarPorId(id).then((medico) => {
        this.validarExistencia(id, medico);
        return this.medicosRepository.eliminarPorId(medico.id);
    });
    }  

  validarExistencia(id, medico) {
      if (!medico) {
          throw new ErrorMedicoNoEncontrado(id);
      }
      return medico;
    }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

module.exports = MedicoService;