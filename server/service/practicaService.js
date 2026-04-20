import PracticaRepository from '../repositories/practicaRepository.js';
import {
    ErrorPracticaCamposFaltantes,
    ErrorPracticaYaExiste,
    ErrorPracticaNoEncontradaCodigo,
    ErrorPracticaNoEncontradaId
} from '../errors/practicaErrors.js';

class PracticaService {
    static _instance;

    constructor({
        practicaRepository = new PracticaRepository()
    } = {}) {
        this.practicaRepository = practicaRepository;
    }

    obtenerPracticas() {
        return this.practicaRepository.obtenerTodos();
    }

    obtenerPracticaPorId(id) {
        return this.practicaRepository.buscarPorId(id)
            .then(practica => this.validarExistenciaId(id, practica));
    }

    obtenerPracticaPorCodigo(codigo) {
        return this.practicaRepository.buscarPorCodigo(codigo)
            .then(practica => this.validarExistenciaCodigo(codigo, practica));
    }

    crearPractica(practica) {

        if (
            !practica ||
            !practica.codigo ||
            !practica.nombre ||
            practica.duracionTurnoEnMins == null ||
            practica.costo == null
        ) {
            return Promise.reject(new Error("Faltan campos obligatorios en la práctica"));
        }

        return this.practicaRepository.buscarPorCodigo(practica.codigo)
            .then(existente => {
                if (existente) {
                    throw new Error(`Ya existe una práctica con código ${practica.codigo}`);
                }

                return this.practicaRepository.crear(practica);
            });
    }

    eliminarPracticaPorId(id) {
        return this.practicaRepository.buscarPorId(id).then((practica) => {
            this.validarExistenciaId(id, practica);
            return this.practicaRepository.eliminarPorId(practica.id);
        });
    }

    actualizarPracticaPorId(id, practica) {
        return this.practicaRepository.actualizarPorId(id, practica)
            .then(practica => this.validarExistenciaCodigo(id, practica));
    }

    validarExistenciaId(id, practica) {
        if (!practica) {
            throw new ErrorPracticaNoEncontradaId(id);
        }
        return practica;
    }

    validarExistenciaCodigo(codigo, practica) {
        if (!practica) {
            throw new ErrorPracticaNoEncontradaCodigo(codigo);
        }
        return practica;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PracticaService;