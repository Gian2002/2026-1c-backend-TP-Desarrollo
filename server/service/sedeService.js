const SedeRepository = require('../repositories/sedeRepository');

const {
    ErrorSedeCamposFaltantes,
    ErrorSedeYaExiste,
    ErrorSedeNoEncontrada
} = require('../errors/sedeErrors');

class SedeService {
    constructor({
        sedesRepository = new SedeRepository()
    } = {}) {
        this.sedesRepository = sedesRepository;
    }

    obtenerSedes() {
        return this.sedesRepository.obtenerTodos();
    }

    obtenerSedePorId(id) {
        return this.sedesRepository.buscarPorId(id)
            .then(sede => this.validarExistencia(id, sede));
    }

    crearSede(sede) {

        if (!sede || !sede.nombre || !sede.codigo) {
            return Promise.reject(new ErrorSedeCamposFaltantes(sede));
        }

        return this.sedesRepository.buscarPorCodigo(sede.codigo)
            .then(existente => {
                if (existente) {
                    throw new ErrorSedeYaExiste(sede.codigo);
                }

                return this.sedesRepository.crear(sede);
            });
    }

    eliminarSedePorId(id) {
        return this.sedesRepository.buscarPorId(id).then((sede) => {
            this.validarExistencia(id, sede);
            return this.sedesRepository.eliminarPorId(sede.id);
        });
    }

    actualizarSedePorId(id, sede) {
        return this.sedesRepository.actualizarPorId(id, sede)
            .then(sede => this.validarExistencia(id, sede));
    }

    validarExistencia(id, sede) {
        if (!sede) {
            throw new ErrorSedeNoEncontrada(id);
        }
        return sede;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

module.exports = SedeService;