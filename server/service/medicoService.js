import MedicosRepository from '../repositories/medicoRepository.js';
import EspecialidadService from './especialidadService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import {
  ErrorMedicoCamposFaltantes,
  ErrorMedicoYaExiste,
  ErrorMedicoNoEncontrado
} from '../errors/medicoErrors.js';

class MedicoService {
  static _instance;

  constructor({
    medicosRepository = MedicosRepository.instance(),
    especialidadService = EspecialidadService.instance(),
    practicaService = PracticaService.instance(),
    sedeService = SedeService.instance()
  } = {}) {
    this.medicosRepository = medicosRepository;
    this.especialidadService = especialidadService;
    this.practicaService = practicaService;
    this.sedeService = sedeService;
  }

  obtenerMedicos() {
    return this.medicosRepository.obtenerTodos();
  }

  obtenerMedicoPorId(id) {
    return this.medicosRepository.buscarPorId(id)
      .then(medico => this.validarExistencia(id, medico));
  }

  crearMedico(medico) {
    if (!medico || !medico.matricula || !medico.nombre) {
      throw new ErrorMedicoCamposFaltantes(medico);
    }

    return this.medicosRepository.buscarPorMatricula(medico.matricula)
      .then(medicoExistente => {
        if (medicoExistente) {
          throw new ErrorMedicoYaExiste(medico.matricula);
        }

        let validaciones = [];
        if (medico.especialidades) {
          validaciones.push(...medico.especialidades.map(id => this.especialidadService.obtenerEspecialidadPorId(id)));
        }
        if (medico.practicas) {
          validaciones.push(...medico.practicas.map(id => this.practicaService.obtenerPracticaPorId(id)));
        }
        if (medico.sedes) {
          validaciones.push(...medico.sedes.map(id => this.sedeService.obtenerSedePorId(id)));
        }

        return Promise.all(validaciones).then(() => {
          return this.medicosRepository.crear(medico);
        });
      });
  }

  actualizarMedicoPorId(id, medico) {
    return this.medicosRepository.actualizarPorId(id, medico)
      .then(medico => this.validarExistencia(id, medico))
  }

  eliminarMedicoPorId(id) {
    return this.medicosRepository.buscarPorId(id).then((medico) => {
      this.validarExistencia(id, medico);
      return this.medicosRepository.eliminarPorId(medico.id);
    });
  }

  agregarDisponibilidadesPorMedicoId(id, body) {

    if (!body || !body.disponibilidades || body.disponibilidades.length === 0 || !body.disponibilidades.every(dispo => dispo.diaSemana && dispo.horaDesde && dispo.horaHasta)) {
      throw new ErrorMedicoCamposFaltantes(body); // Revisar de implementar un error específico para disponibilidad horaria. Tambien hay que validar que el formato de los campos sea correcto (ej: horaInicio y horaFin sean horas validas, diaSemana sea un valor valido, etc)
    }

    return this.medicosRepository.actualizarDisponibilidadesPorId(id, body).then((medico) => {
      this.validarExistencia(id, medico);
      return medico;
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

export default MedicoService;