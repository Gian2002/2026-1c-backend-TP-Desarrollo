import PracticaRepository from '../repositories/practicaRepository.js';
import {
    ErrorPracticaCamposFaltantes,
    ErrorPracticaYaExiste,
    ErrorPracticaNoEncontrada,
    ErrorPracticaNoEncontradaCodigo
} from '../errors/practicaErrors.js';
import { duracionSchema } from '../validators/practicaValidator.js';
import { ErrorPracticaInvalida } from '../errors/practicaErrors.js';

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

    validarDuracion(duracion) {
        const resultado = duracionSchema.safeParse(duracion);

        if (!resultado.success) {
        throw new ErrorPracticaInvalida(resultado.error.issues);
        }
    }

    crearPractica(practica) {
        return Promise.resolve().then(() => {
            if (!practica || !practica.codigo || !practica.nombre || !practica.duracionTurnoEnMins || !practica.costo) {
                throw new ErrorPracticaCamposFaltantes(practica);
            }

            this.validarDuracion(practica.duracionTurnoEnMins);

        return this.practicaRepository.obtenerTodos()
        }).then(practicas => {
                const nombreNormalizado =
                    this.normalizarTexto(practica.nombre);

                const existente = practicas.find(p =>
                    this.normalizarTexto(p.nombre) === nombreNormalizado
                );

                if (existente) {
                    throw new ErrorPracticaYaExiste(practica.nombre);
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

        if (practica.duracionTurnoEnMins !== undefined) {
            this.validarDuracion(practica.duracionTurnoEnMins);
        }
        
          return this.practicaRepository.obtenerTodos()
            .then(practicas => {
                if (practica.nombre) {
                    const nombreNormalizado =
                        this.normalizarTexto(practica.nombre);

                    const existente = practicas.find(p =>
                        p.id !== id &&
                        this.normalizarTexto(p.nombre) === nombreNormalizado
                    );

                    if (existente) {
                        throw new ErrorPracticaYaExiste(practica.nombre);
                    }
                }
                return this.practicaRepository.actualizarPorId(id, practica);
            })
            .then(practica => this.validarExistencia(id, practica));
    }

    obtenerPracticaPorCodigo(codigo) {
    return this.practicaRepository.buscarPorCodigo(codigo)
        .then(practica =>
            this.validarExistenciaCodigo(codigo, practica)
        );}

    validarExistenciaCodigo(codigo, practica) {
        if (!practica) {
            throw new ErrorPracticaNoEncontradaCodigo(codigo);}
        return practica;
    }

    validarExistencia(id, practica) {
        if (!practica) {
            throw new ErrorPracticaNoEncontrada(id);}
        return practica;
    }

    normalizarTexto(texto) {
        return texto
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PracticaService;