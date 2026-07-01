import {  matriculaSchema,
          nombreSchema,
          disponibilidadesSchema,
          disponibilidadSchema  } from '../validators/medicoValidator.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';
import EspecialidadService from './especialidadService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import { ErrorUsuarioNoEncontrado } from '../errors/usuarioErrors.js';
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
  ErrorPracticaNoAsignadaAlMedico,
  ErrorMedicoSinPermiso
} from '../errors/medicoErrors.js';

class MedicoService {
  static _instance;

  constructor({
    medicoRepository = MedicoRepository.instance(),
    usuarioRepository = UsuarioRepository.instance(),
    especialidadService = EspecialidadService.instance(),
    practicaService = PracticaService.instance(),
    sedeService = SedeService.instance()
  } = {}) {
    this.medicoRepository = medicoRepository;
    this.usuarioRepository = usuarioRepository;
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
  }

  validarMatricula(matricula) {
    const matriculaValidation = matriculaSchema.safeParse(matricula);
    if (!matriculaValidation.success) {
      throw new ErrorMatriculaInvalida(matriculaValidation.error.issues);
    }
  }

  crearMedico(medico) {
    if (!medico || !medico.matricula || !medico.nombre || !medico.usuario) {
      return Promise.reject(new ErrorMedicoCamposFaltantes(medico));
    }

    this.validarNombre(medico.nombre);
    this.validarMatricula(medico.matricula);

    if (medico.disponibilidades) {
      this.validarDisponibilidades(medico.disponibilidades);
    }

    const usuarioId = medico.usuario?.id ?? medico.usuario;

    return this.usuarioRepository.buscarPorId(usuarioId)
      .then(usuario => {
        if (!usuario) {
          throw new ErrorUsuarioNoEncontrado(usuarioId);
        }

        return this.medicoRepository.buscarPorMatricula(medico.matricula);
      })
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

  actualizarMedicoPorId(id, medico, usuarioSolicitante) {
    if (medico.nombre !== undefined) {
        this.validarNombre(medico.nombre);
    }
    if (medico.matricula !== undefined) {
        this.validarMatricula(medico.matricula);
    }

    return this.medicoRepository.buscarPorId(id)
        .then(existente => {
            this.validarExistencia(id, existente);

            if (usuarioSolicitante.rol !== 'admin' &&
                String(existente.usuario.id) !== String(usuarioSolicitante.id)) {
                throw new ErrorMedicoSinPermiso();
            }

            return Promise.all([
                medico.especialidades !== undefined
                    ? Promise.all(medico.especialidades.map(idEsp => this.especialidadService.obtenerEspecialidadPorId(idEsp)))
                    : Promise.resolve(undefined),
                medico.practicas !== undefined
                    ? Promise.all(medico.practicas.map(idPr => this.practicaService.obtenerPracticaPorId(idPr)))
                    : Promise.resolve(undefined),
                medico.sedes !== undefined
                    ? Promise.all(medico.sedes.map(idSe => this.sedeService.obtenerSedePorId(idSe)))
                    : Promise.resolve(undefined)
            ]);
        })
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

  _construirDisponibilidades(medico, disponibilidades) {
    return disponibilidades.map(d => {
      if (!d || !d.diaSemana || !d.horaDesde || !d.horaHasta || !d.sede) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (!d.especialidad && !d.practica) {
        throw new ErrorDisponibilidadCamposFaltantes();
      }
      if (d.especialidad && d.practica) {
        throw new ErrorDisponibilidadServiciosAmbiguos();
      }

      const sede = (medico.sedes ?? []).find(s => String(s.id) === String(d.sede));
      if (!sede) throw new ErrorDisponibilidadSedeInvalida(d.sede);

      let especialidad = null;
      let practica = null;
      if (d.especialidad) {
        especialidad = (medico.especialidades ?? []).find(e => String(e.id) === String(d.especialidad));
        if (!especialidad) throw new ErrorDisponibilidadServicioInvalido('especialidad', d.especialidad);
      } else {
        practica = (medico.practicas ?? []).find(p => String(p.id) === String(d.practica));
        if (!practica) throw new ErrorDisponibilidadServicioInvalido('práctica', d.practica);
      }

      const dia = typeof d.diaSemana === 'number' ? d.diaSemana : DiaSemana[d.diaSemana];
      return new DisponibilidadHoraria(dia, d.horaDesde, d.horaHasta, sede, especialidad, practica);
    });
  }

  validarDisponibilidades(input) {
    const schema = Array.isArray(input) ? disponibilidadesSchema : disponibilidadSchema;
    const resultado = schema.safeParse(input);
    if (!resultado.success) {
      throw new ErrorDisponibilidadInvalida(resultado.error.issues);
    }
  }

  agregarDisponibilidadesPorMedicoId(id, body, usuarioSolicitante) {
    if (!body || !Array.isArray(body.disponibilidades) || body.disponibilidades.length === 0) {
      return Promise.reject(new ErrorDisponibilidadesVacias());
    }

    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario._id) !== String(usuarioSolicitante.id)) {
          throw new ErrorMedicoSinPermiso();
        }
        const instancias = this._construirDisponibilidades(medico, body.disponibilidades);
        return this.medicoRepository.actualizarDisponibilidadesPorId(id, { disponibilidades: instancias });
      })
      .then(medico => this.validarExistencia(id, medico));
  }

  actualizarDisponibilidadesPorMedicoId(id, body, usuarioSolicitante) {
    if (!body || !Array.isArray(body.disponibilidades) || body.disponibilidades.length === 0) {
      return Promise.reject(new ErrorDisponibilidadesVacias());
    }

    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario._id) !== String(usuarioSolicitante.id)) {
          throw new ErrorMedicoSinPermiso();
        }
        const instancias = this._construirDisponibilidades(medico, body.disponibilidades);
        return this.medicoRepository.reemplazarDisponibilidadesPorId(id, { disponibilidades: instancias });
      })
      .then(medico => this.validarExistencia(id, medico));
  }

  eliminarDisponibilidadPorMedicoId(id, idDisponibilidad, usuarioSolicitante) {
    if (!idDisponibilidad) {
      return Promise.reject(new ErrorDisponibilidadCamposFaltantes());
    }
    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario.id) !== String(usuarioSolicitante.id)) {
          throw new ErrorMedicoSinPermiso();
        }
        return this.medicoRepository.eliminarDisponibilidadPorMedicoId(id, idDisponibilidad);
      })
      .then(medico => this.validarExistencia(id, medico));
  } 

  obtenerEspecialidadesPorMedicoId(id) {
    return this.medicoRepository.buscarPorId(id)
      .then(medico => {
        this.validarExistencia(id, medico);
        return medico.especialidades;
      });
  }

  agregarEspecialidadPorMedicoId(idMedico, body, usuarioSolicitante) {
    if (!body || !body.nombre) {
      return Promise.reject(new ErrorCamposFaltantesEspecialidades(body));
    }

    return Promise.all([
      this.medicoRepository.buscarPorId(idMedico),
      this.especialidadService.obtenerEspecialidadPorNombre(body.nombre)
    ])
    .then(([medico, especialidad]) => {
      this.validarExistencia(idMedico, medico);
      if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario.id) !== String(usuarioSolicitante.id)) {
        throw new ErrorMedicoSinPermiso();
      }
      const yaExiste = medico.especialidades.some(e => String(e._id ?? e.id) === String(especialidad._id ?? especialidad.id));
      if (yaExiste) throw new ErrorEspecialidadYaAsignada();
      return this.medicoRepository.agregarEspecialidadPorMedicoId(idMedico, especialidad);
    });
}

  eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad, usuarioSolicitante) {
    return this.medicoRepository.buscarPorId(idMedico)
      .then(medico => {
        this.validarExistencia(idMedico, medico);
        if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario.id) !== String(usuarioSolicitante.id)) {
          throw new ErrorMedicoSinPermiso();
        }
        const existe = medico.especialidades.some(e => String(e._id ?? e.id) === String(idEspecialidad));
        if (!existe) throw new ErrorEspecialidadNoAsignadaAlMedico();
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

  agregarPracticaPorMedicoId(idMedico, body, usuarioSolicitante) {
    if (!body || !body.codigo) {
      return Promise.reject(new ErrorCamposFaltantesPractica(body));
    }

    return Promise.all([
      this.medicoRepository.buscarPorId(idMedico),
      this.practicaService.obtenerPracticaPorCodigo(body.codigo)
    ])
    .then(([medico, practica]) => {
      this.validarExistencia(idMedico, medico);
      if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario.id) !== String(usuarioSolicitante.id)) {
        throw new ErrorMedicoSinPermiso();
      }
      const yaExiste = medico.practicas.some(p => String(p._id ?? p.id) === String(practica._id ?? practica.id));
      if (yaExiste) throw new ErrorPracticaYaAsignada();
      return this.medicoRepository.agregarPracticaPorMedicoId(idMedico, practica);
    });
  }

  eliminarPracticaPorMedicoId(idMedico, idPractica, usuarioSolicitante) {
    return this.medicoRepository.buscarPorId(idMedico)
      .then(medico => {
        this.validarExistencia(idMedico, medico);
        if (usuarioSolicitante.rol !== 'admin' && String(medico.usuario.id) !== String(usuarioSolicitante.id)) {
          throw new ErrorMedicoSinPermiso();
        }
        const existe = medico.practicas.some(p => String(p._id ?? p.id) === String(idPractica));
        if (!existe) throw new ErrorPracticaNoAsignadaAlMedico();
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