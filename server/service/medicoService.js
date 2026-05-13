import {  matriculaSchema,
          nombreSchema,
          disponibilidadesSchema,
          disponibilidadSchema  } from '../validators/medicoValidator.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadService from './especialidadService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import {
  ErrorMedicoCamposFaltantes,
  ErrorMedicoYaExiste,
  ErrorMatriculaInvalida,
  ErrorNombreInvalido,
  ErrorMedicoNoEncontrado,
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
        throw new ErrorCamposFaltantesEspecialidades(body);
    }

    return Promise.all([
        this.medicosRepository.buscarPorId(idMedico),
        this.especialidadService.obtenerEspecialidadPorNombre(body.nombre)
    ])
    .then(([medico, especialidad]) => {

        this.validarExistencia(idMedico, medico);

        const yaExiste = medico.especialidades.some(
            e => e.id === especialidad.id
        );

        if (yaExiste) {
            throw new ErrorEspecialidadYaAsignada(body);
        }

        return this.medicosRepository.agregarEspecialidadPorMedicoId(
            idMedico,
            especialidad
        );
    });
}

eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad) {

    return this.medicosRepository.buscarPorId(idMedico)
        .then(medico => {

            this.validarExistencia(idMedico, medico);

            const existe = medico.especialidades.some(
                e => e.id === idEspecialidad
            );

            if (!existe) {
                throw new ErrorEspecialidadNoAsignadaAlMedico();
            }

            return this.medicosRepository.eliminarEspecialidadPorMedicoId(
                idMedico,
                idEspecialidad
            );
        });
}

  validarExistencia(id, medico) {
    if (!medico) {
      throw new ErrorMedicoNoEncontrado(id);
    }
    return medico;
  }

    obtenerPracticasPorMedicoId(id) {
    return this.medicosRepository.buscarPorId(id)
        .then(medico => {
            this.validarExistencia(id, medico);
            return medico.practicas;
        });
}

agregarPracticaPorMedicoId(idMedico, body) {

    if (!body || !body.codigo) {
        throw new ErrorCamposFaltantesPractica(body);
    }

    return Promise.all([
        this.medicosRepository.buscarPorId(idMedico),
        this.practicaService.obtenerPracticaPorCodigo(body.codigo)
    ])
    .then(([medico, practica]) => {

        this.validarExistencia(idMedico, medico);

        const yaExiste = medico.practicas.some(
            p => p.id === practica.id
        );

        if (yaExiste) {
            throw new ErrorPracticaYaAsignada(body);
        }

        return this.medicosRepository.agregarPracticaPorMedicoId(
            idMedico,
            practica
        );
    });
}

eliminarPracticaPorMedicoId(idMedico, idPractica) {

    return this.medicosRepository.buscarPorId(idMedico)
        .then(medico => {

            this.validarExistencia(idMedico, medico);

            const existe = medico.practicas.some(
                p => p.id === idPractica
            );

            if (!existe) {
                throw new ErrorPracticaNoAsignadaAlMedico();
            }

            return this.medicosRepository.eliminarPracticaPorMedicoId(
                idMedico,
                idPractica
            );
        });
}

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoService;