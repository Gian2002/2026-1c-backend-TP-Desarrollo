import PracticaRepository from '../repositories/practicaRepository.js';
import {
    ErrorPracticaCamposFaltantes,
    ErrorPracticaYaExiste,
    ErrorPracticaNoEncontrada
} from '../errors/practicaErrors.js';

class PracticaService {
    static _instance;

    constructor({
        practicaRepository = PracticaRepository.instance()
    } = {}) {
        this.practicaRepository = practicaRepository;
    }

    obtenerPracticas() {
        return this.practicaRepository.obtenerTodos();
    }

    obtenerPracticaPorId(id) {
        return this.practicaRepository.buscarPorId(id)
            .then(practica => this.validarExistencia(id, practica));
    }

    // obtenerPracticaPorCodigo(codigo) {
    //     return this.practicaRepository.buscarPorCodigo(codigo)
    //         .then(practica => this.validarExistenciaCodigo(codigo, practica));
    // }

    crearPractica(practica) {

        if (!practica || !practica.codigo || !practica.nombre || !practica.duracionTurnoEnMins || !practica.costo) {
            return Promise.reject(new ErrorPracticaCamposFaltantes(practica));
        }

        return this.practicaRepository.buscarPorCodigo(practica.codigo)
            .then(existente => {
                if (existente) {
                    throw new ErrorPracticaYaExiste(practica.codigo);
                }

                return this.practicaRepository.crear(practica);
            });
    }

    eliminarPracticaPorId(id) {
        return this.practicaRepository.buscarPorId(id).then((practica) => {
            this.validarExistencia(id, practica);
            return this.practicaRepository.eliminarPorId(practica.id);
        });
    }

    actualizarPracticaPorId(id, practica) {
        return this.practicaRepository.actualizarPorId(id, practica)
            .then(practica => this.validarExistencia(id, practica));
    }

    validarExistencia(id, practica) {
        if (!practica) {
            throw new ErrorPracticaNoEncontrada(id);
        }
        return practica;
    }

    // validarExistenciaCodigo(codigo, practica) {
    //     if (!practica) {
    //         throw new ErrorPracticaNoEncontradaCodigo(codigo);
    //     }
    //     return practica;
    // }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PracticaService;