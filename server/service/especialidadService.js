import EspecialidadRepository from '../repositories/especialidadRepository.js';
import {
    ErrorEspecialidadCamposFaltantes,
    ErrorEspecialidadYaExiste,
    ErrorEspecialidadNoEncontradaId
} from '../errors/especialidadErrors.js';

class EspecialidadService {
    static _instance;

    constructor({
        especialidadRepository = new EspecialidadRepository()
    } = {}) {
        this.especialidadRepository = especialidadRepository;
    }

    obtenerEspecialidades() {
        return this.especialidadRepository.obtenerTodos();
    }

    obtenerEspecialidadPorId(id) {
        return this.especialidadRepository.buscarPorId(id)
            .then(especialidad => this.validarExistenciaId(id, especialidad));
    }

    obtenerEspecialidadPorNombre(nombre) {
        return this.especialidadRepository.buscarPorNombre(nombre);
    }

    crearEspecialidad(especialidad) {
        if (
            !especialidad ||
            !especialidad.nombre ||
            especialidad.duracionTurnoEnMins == null ||
            especialidad.costoConsulta == null
        ) {
            return Promise.reject(new ErrorEspecialidadCamposFaltantes(especialidad));
        }

        return this.especialidadRepository.buscarPorNombre(especialidad.nombre)
            .then(existente => {
                if (existente) {
                    throw new ErrorEspecialidadYaExiste(especialidad.nombre);
                }
                return this.especialidadRepository.crear(especialidad);
            });
    }

    actualizarEspecialidadPorId(id, especialidad) {
        return this.especialidadRepository.actualizarPorId(id, especialidad)
            .then(e => this.validarExistenciaId(id, e));
    }

    eliminarEspecialidadPorId(id) {
        return this.especialidadRepository.buscarPorId(id).then((especialidad) => {
            this.validarExistenciaId(id, especialidad);
            return this.especialidadRepository.eliminarPorId(especialidad.id);
        });
    }

    validarExistenciaId(id, especialidad) {
        if (!especialidad) {
            throw new ErrorEspecialidadNoEncontradaId(id);
        }
        return especialidad;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default EspecialidadService;
