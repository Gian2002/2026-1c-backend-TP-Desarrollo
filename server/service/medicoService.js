import MedicosRepository from '../repositories/medicoRepository.js';
import EspecialidadService from './especialidadService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import {
  ErrorMedicoCamposFaltantes,
  ErrorMedicoYaExiste,
  ErrorMedicoNoEncontrado,
  ErrorDisponibilidadCamposFaltantes,
  ErrorDisponibilidadServiciosAmbiguos,
  ErrorDisponibilidadSedeInvalida,
  ErrorDisponibilidadServicioInvalido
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

        return Promise.all([
          Promise.all((medico.especialidades || []).map(id => this.especialidadService.obtenerEspecialidadPorId(id))),
          Promise.all((medico.practicas || []).map(id => this.practicaService.obtenerPracticaPorId(id))),
          Promise.all((medico.sedes || []).map(id => this.sedeService.obtenerSedePorId(id)))
        ]).then(([especialidades, practicas, sedes]) => {
          return this.medicosRepository.crear({
            ...medico,
            especialidades,
            practicas,
            sedes
          });
        });
      });
  }

  actualizarMedicoPorId(id, medico) {
    return this.medicosRepository.buscarPorId(id)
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
        return this.medicosRepository.actualizarPorId(id, datos);
      })
      .then(medicoActualizado => this.validarExistencia(id, medicoActualizado));
  }

  eliminarMedicoPorId(id) {
    return this.medicosRepository.buscarPorId(id).then((medico) => {
      this.validarExistencia(id, medico);
      return this.medicosRepository.eliminarPorId(medico.id);
    });
  }

  agregarDisponibilidadesPorMedicoId(id, body) {

    if (!body || !Array.isArray(body.disponibilidades) || body.disponibilidades.length === 0) {
      throw new ErrorDisponibilidadCamposFaltantes();
    }

    for (const d of body.disponibilidades) {
      if (!d || !d.diaSemana || !d.horaDesde || !d.horaHasta || !d.sedeId) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (!d.especialidadId && !d.practicaId) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (d.especialidadId && d.practicaId) {
        throw new ErrorDisponibilidadServiciosAmbiguos();
      }
    }

    return this.medicosRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);

        const instancias = body.disponibilidades.map(d => {
          const sede = (medico.sedes ?? []).find(s => String(s.id) === String(d.sedeId));
          if (!sede) throw new ErrorDisponibilidadSedeInvalida(d.sedeId);

          let especialidad = null;
          let practica = null;
          if (d.especialidadId) {
            especialidad = (medico.especialidades ?? []).find(e => String(e.id) === String(d.especialidadId));
            if (!especialidad) throw new ErrorDisponibilidadServicioInvalido('especialidad', d.especialidadId);
          } else {
            practica = (medico.practicas ?? []).find(p => String(p.id) === String(d.practicaId));
            if (!practica) throw new ErrorDisponibilidadServicioInvalido('práctica', d.practicaId);
          }

          const dia = typeof d.diaSemana === 'number' ? d.diaSemana : DiaSemana[d.diaSemana];
          return new DisponibilidadHoraria(dia, d.horaDesde, d.horaHasta, sede, especialidad, practica);
        });

        return this.medicosRepository.actualizarDisponibilidadesPorId(id, { disponibilidades: instancias });
      })
      .then(medico => {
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