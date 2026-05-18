import {  matriculaSchema,
          nombreSchema,
          disponibilidadesSchema,
          disponibilidadSchema  } from '../validators/medicoValidator.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadService from './especialidadService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import {
  ErrorMedicoCamposFaltantes,
  ErrorMedicoYaExiste,
  ErrorMatriculaInvalida,
  ErrorNombreInvalido,
  ErrorMedicoNoEncontrado,
  ErrorDisponibilidadCamposFaltantes,
  ErrorDisponibilidadesVacias,
  ErrorDisponibilidadServiciosAmbiguos,
  ErrorDisponibilidadSedeInvalida,
  ErrorDisponibilidadServicioInvalido,
  ErrorDisponibilidadInvalida,
  ErrorCamposFaltantesEspecialidades,
  ErrorCamposFaltantesPractica,
  ErrorEspecialidadNoAsignadaAlMedico,
  ErrorEspecialidadYaAsignada,
  ErrorPracticaYaAsignada,
  ErrorPracticaNoAsignadaAlMedico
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

  validarNombre(nombre) {
    const nombreValidation = nombreSchema.safeParse(nombre);
    if (!nombreValidation.success) {
      throw new ErrorNombreInvalido(nombreValidation.error.issues);
    }
  } // Está bien que sea sincrono ya que no tocan el repository ni devuelven promesas

  validarMatricula(matricula) {
    const matriculaValidation = matriculaSchema.safeParse(matricula);
    if (!matriculaValidation.success) {
      throw new ErrorMatriculaInvalida(matriculaValidation.error.issues);
    }
  } // Está bien que sea sincrono ya que no tocan el repository ni devuelven promesas

  crearMedico(medico) {
    if (!medico || !medico.matricula || !medico.nombre) {
      return Promise.reject(new ErrorMedicoCamposFaltantes(medico));
    }
      
    this.validarNombre(medico.nombre);
    this.validarMatricula(medico.matricula);

    if(medico.disponibilidades) {
        this.validarDisponibilidades(medico.disponibilidades);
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
    if (medico.nombre !== undefined) {
        this.validarNombre(medico.nombre);
    }

    if (medico.matricula !== undefined) {
        this.validarMatricula(medico.matricula);
    }
    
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

  /**
   * Construye instancias de DisponibilidadHoraria validando que cada body item
   * tenga sede + servicio (especialidad XOR practica) y que pertenezcan al médico.
   * @private
   */
  _construirDisponibilidades(medico, disponibilidades) {
    return disponibilidades.map(d => {
      if (!d || !d.diaSemana || !d.horaDesde || !d.horaHasta || !d.sedeId) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (!d.especialidadId && !d.practicaId) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (d.especialidadId && d.practicaId) {
        throw new ErrorDisponibilidadServiciosAmbiguos();
      }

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
  }

  agregarDisponibilidadesPorMedicoId(id, body) {
    if (!body || !Array.isArray(body.disponibilidades) || body.disponibilidades.length === 0) {
      return Promise.reject(new ErrorDisponibilidadesVacias());
    }

    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        const instancias = this._construirDisponibilidades(medico, body.disponibilidades);
        return this.medicoRepository.actualizarDisponibilidadesPorId(id, { disponibilidades: instancias });
      })
      .then(medico => this.validarExistencia(id, medico));
  }
validarDisponibilidades(input) {
    const schema = Array.isArray(input) ? disponibilidadesSchema : disponibilidadSchema;
    const resultado = schema.safeParse(input);
    if (!resultado.success) {
        throw new ErrorDisponibilidadInvalida(resultado.error.issues);
    }
}
  
eliminarDisponibilidadPorMedicoId(id, disponibilidad) {
    if (!disponibilidad) {
        throw new ErrorDisponibilidadInvalida([{ message: 'La disponibilidad es requerida' }]);
    }

    this.validarDisponibilidades(disponibilidad);

    return this.medicosRepository.eliminarDisponibilidadPorMedicoId(id, disponibilidad.diaSemana, disponibilidad.horaDesde, disponibilidad.horaHasta)
        .then(medico => this.validarExistencia(id, medico));
  }

actualizarDisponibilidadesPorMedicoId(id, body) {
    if (!body || !body.disponibilidades) {
        throw new ErrorDisponibilidadInvalida([{ message: 'Las disponibilidades son requeridas' }]);
    }

    this.validarDisponibilidades(body.disponibilidades);

    return this.medicosRepository
        .reemplazarDisponibilidadesPorId(id, body)
        .then(medico => this.validarExistencia(id, medico));
}

  actualizarDisponibilidadesPorMedicoId(id, body) {
    if (!body || !Array.isArray(body.disponibilidades) || body.disponibilidades.length === 0) {
      return Promise.reject(new ErrorDisponibilidadesVacias());
    }

    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        const instancias = this._construirDisponibilidades(medico, body.disponibilidades);
        return this.medicoRepository.reemplazarDisponibilidadesPorId(id, { disponibilidades: instancias });
      })
      .then(medico => this.validarExistencia(id, medico));
  }

  eliminarDisponibilidadPorMedicoId(id, body) {
    if (!body || !body.diaSemana || !body.horaDesde || !body.horaHasta) {
      return Promise.reject(new ErrorDisponibilidadCamposFaltantes());
    }
    return this.medicoRepository.eliminarDisponibilidadPorMedicoId(id, body.diaSemana, body.horaDesde, body.horaHasta)
      .then(medico => this.validarExistencia(id, medico));
  }

  obtenerEspecialidadesPorMedicoId(id) {
    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        return medico.especialidades;
      });
  }
  agregarDisponibilidadesPorMedicoId(id, body) {
    if (!body || !body.disponibilidades) {
        throw new ErrorDisponibilidadInvalida([{ message: 'Las disponibilidades son requeridas' }]);
    }

    this.validarDisponibilidades(body.disponibilidades); // cubre array vacío y campos inválidos

    return this.medicoRepository
        .actualizarDisponibilidadesPorId(id, body)
        .then(medico => {
            this.validarExistencia(id, medico);
            return medico;
        });
}

  agregarEspecialidadPorMedicoId(idMedico, body) {
    if (!body || !body.nombre) {
      return Promise.reject(new ErrorCamposFaltantesEspecialidades(body));
    }

    return Promise.all([
      this.medicoRepository.buscarPorId(idMedico),
      this.especialidadService.obtenerEspecialidadPorNombre(body.nombre)
    ])
    .then(([medico, especialidad]) => {
      this.validarExistencia(idMedico, medico);

      const yaExiste = medico.especialidades.some(e => String(e._id ?? e.id) === String(especialidad._id ?? especialidad.id));
      if (yaExiste) {
        throw new ErrorEspecialidadYaAsignada();
      }

      return this.medicoRepository.agregarEspecialidadPorMedicoId(idMedico, especialidad);
    });
  }

  eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad) {
    return this.medicoRepository.buscarPorId(idMedico)
      .then(medico => {
        this.validarExistencia(idMedico, medico);

        const existe = medico.especialidades.some(e => String(e._id ?? e.id) === String(idEspecialidad));
        if (!existe) {
          throw new ErrorEspecialidadNoAsignadaAlMedico();
        }

        return this.medicoRepository.eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad);
      });
  }

  obtenerPracticasPorMedicoId(id) {
    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        return medico.practicas;
      });
  }

  agregarPracticaPorMedicoId(idMedico, body) {
    if (!body || !body.codigo) {
      return Promise.reject(new ErrorCamposFaltantesPractica(body));
    }

    return Promise.all([
      this.medicoRepository.buscarPorId(idMedico),
      this.practicaService.obtenerPracticaPorCodigo(body.codigo)
    ])
    .then(([medico, practica]) => {
      this.validarExistencia(idMedico, medico);

      const yaExiste = medico.practicas.some(p => String(p._id ?? p.id) === String(practica._id ?? practica.id));
      if (yaExiste) {
        throw new ErrorPracticaYaAsignada();
      }

      return this.medicoRepository.agregarPracticaPorMedicoId(idMedico, practica);
    });
  }

  eliminarPracticaPorMedicoId(idMedico, idPractica) {
    return this.medicoRepository.buscarPorId(idMedico)
      .then(medico => {
        this.validarExistencia(idMedico, medico);

        const existe = medico.practicas.some(p => String(p._id ?? p.id) === String(idPractica));
        if (!existe) {
          throw new ErrorPracticaNoAsignadaAlMedico();
        }

        return this.medicoRepository.eliminarPracticaPorMedicoId(idMedico, idPractica);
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
