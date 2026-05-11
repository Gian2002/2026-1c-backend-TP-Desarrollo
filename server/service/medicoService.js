import MedicoRepository from '../repositories/medicoRepository.js';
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
    medicoRepository = MedicoRepository.instance(),
    especialidadService = EspecialidadService.instance(),
    practicaService = PracticaService.instance(),
    sedeService = SedeService.instance()
  } = {}) {
    this.medicoRepository = medicoRepository;
    this.especialidadService = especialidadService;
    this.practicaService = practicaService;
    this.sedeService = sedeService;
  }

  obtenerMedicos() {
    return this.medicoRepository.obtenerTodos();
  }

  obtenerMedicoPorId(id) {
    return this.medicoRepository.buscarPorId(id)
      .then(medico => this.validarExistencia(id, medico));
  }

  crearMedico(medico) {
    if (!medico || !medico.matricula || !medico.nombre) {
      return Promise.reject(new ErrorMedicoCamposFaltantes(medico));
    }

    return this.medicoRepository.buscarPorMatricula(medico.matricula)
      .then(medicoExistente => {
        if (medicoExistente) {
          throw new ErrorMedicoYaExiste(medico.matricula);
        }

        return Promise.all([
          Promise.all((medico.especialidades || []).map(id => this.especialidadService.obtenerEspecialidadPorId(id))),
          Promise.all((medico.practicas || []).map(id => this.practicaService.obtenerPracticaPorId(id))),
          Promise.all((medico.sedes || []).map(id => this.sedeService.obtenerSedePorId(id)))
        ]).then(([especialidades, practicas, sedes]) => {
          return this.medicoRepository.crear({
            ...medico,
            especialidades,
            practicas,
            sedes
          });
        });
      });
  }

  actualizarMedicoPorId(id, medico) {
    return this.medicoRepository.buscarPorId(id)
      .then(existente => this.validarExistencia(id, existente))
      .then(() => Promise.all([
        medico.especialidades !== undefined
          ? Promise.all(medico.especialidades.map(idEsp => this.especialidadService.obtenerEspecialidadPorId(idEsp)))
          : Promise.resolve(undefined),
        medico.practicas !== undefined
          ? Promise.all(medico.practicas.map(idPr => this.practicaService.obtenerPracticaPorId(idPr)))
          : Promise.resolve(undefined),
        medico.sedes !== undefined
          ? Promise.all(medico.sedes.map(idSe => this.sedeService.obtenerSedePorId(idSe)))
          : Promise.resolve(undefined)
      ]))
      .then(([especialidades, practicas, sedes]) => {
        const datos = { ...medico };
        if (especialidades !== undefined) datos.especialidades = especialidades;
        if (practicas !== undefined) datos.practicas = practicas;
        if (sedes !== undefined) datos.sedes = sedes;
        return this.medicoRepository.actualizarPorId(id, datos);
      })
      .then(medicoActualizado => this.validarExistencia(id, medicoActualizado));
  }

  eliminarMedicoPorId(id) {
    return this.medicoRepository.buscarPorId(id).then((medico) => {
      this.validarExistencia(id, medico);
      return this.medicoRepository.eliminarPorId(medico.id);
    });
  }

  agregarDisponibilidadesPorMedicoId(id, body) {

    if (!body || !body.disponibilidades || body.disponibilidades.length === 0 || !body.disponibilidades.every(dispo => dispo.diaSemana && dispo.horaDesde && dispo.horaHasta)) {
      return Promise.reject(new ErrorMedicoCamposFaltantes(body)); // Revisar de implementar un error específico para disponibilidad horaria. Tambien hay que validar que el formato de los campos sea correcto (ej: horaInicio y horaFin sean horas validas, diaSemana sea un valor valido, etc)
    }

    return this.medicoRepository.actualizarDisponibilidadesPorId(id, body).then((medico) => {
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