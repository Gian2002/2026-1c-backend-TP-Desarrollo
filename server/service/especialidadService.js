import EspecialidadRepository from '../repositories/especialidadRepository.js';
import {
    ErrorEspecialidadCamposFaltantes,
    ErrorEspecialidadYaExiste,
    ErrorEspecialidadNoEncontradaNombre,
    ErrorEspecialidadNoEncontrada
} from '../errors/especialidadErrors.js';

class EspecialidadService {
    static _instance;

    constructor({
        especialidadRepository = EspecialidadRepository.instance()
    } = {}) {
        this.especialidadRepository = especialidadRepository;
    }

    obtenerEspecialidades() {
        return this.especialidadRepository.obtenerTodos();
    }

    obtenerEspecialidadPorId(id) {
        return this.especialidadRepository.buscarPorId(id)
            .then(especialidad => this.validarExistencia(id, especialidad));
    }

    obtenerEspecialidadPorNombre(nombre) {
    return this.especialidadRepository.buscarPorNombre(nombre)
        .then(especialidad => {
            if (!especialidad) {
                throw new ErrorEspecialidadNoEncontradaNombre(nombre);
            }
            return especialidad;
        });
    }

    // obtenerEspecialidadPorNombre(nombre) {
    //     return this.especialidadRepository.buscarPorNombre(nombre);
    // }

    crearEspecialidad(especialidad) {
        if (!especialidad || !especialidad.nombre || !especialidad.duracionTurnoEnMins || !especialidad.costoConsulta) {
            return Promise.reject(new ErrorEspecialidadCamposFaltantes(especialidad));
        }

         return this.especialidadRepository.obtenerTodos()
            .then(especialidades => {
                const nombreNormalizado = this.normalizarTexto(especialidad.nombre);
                const existente = especialidades.find(e =>
                    this.normalizarTexto(e.nombre) === nombreNormalizado
                );

                if (existente) {
                    throw new ErrorEspecialidadYaExiste(especialidad.nombre);
                }

                return this.especialidadRepository.crear(especialidad);
            });
    }

    actualizarEspecialidadPorId(id, especialidad) {
        return this.especialidadRepository.obtenerTodos()
            .then(especialidades => {
                if (especialidad.nombre) {
                    const nombreNormalizado =
                        this.normalizarTexto(especialidad.nombre);
                    const existente = especialidades.find(e =>
                        e.id !== id &&
                        this.normalizarTexto(e.nombre) === nombreNormalizado
                    );

                    if (existente) {
                        throw new ErrorEspecialidadYaExiste(especialidad.nombre);
                    }
                }

                return this.especialidadRepository.actualizarPorId(id, especialidad);
            })
            .then(e => this.validarExistencia(id, e));
    }

    eliminarEspecialidadPorId(id) {
        return this.especialidadRepository.buscarPorId(id).then((especialidad) => {
            this.validarExistencia(id, especialidad);
            return this.especialidadRepository.eliminarPorId(especialidad.id);
        });
    }

    validarExistencia(id, especialidad) {
        if (!especialidad) {
            throw new ErrorEspecialidadNoEncontrada(id);
        }
        return especialidad;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    normalizarTexto(texto) {
        return texto
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }
}

export default EspecialidadService;
