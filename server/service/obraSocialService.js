const ObraSocialRepository = require('../repositories/obraSocialRepository');

const {
    ErrorObraSocialCamposFaltantes,
    ErrorObraSocialYaExiste,
    ErrorObraSocialNoEncontrado
} = require('../errors/obraSocialErrors');

class obraSocialService {
    constructor({
        obraSocialRepository = new ObraSocialRepository()
    } = {}) {
        this.obraSocialRepository = obraSocialRepository;
    }

    obtenerObrasSociales() {
        return this.obraSocialRepository.obtenerTodos();
    }

    obtenerObraSocialPorId(id) {
        return this.obraSocialRepository.buscarPorId(id)
            .then(os => this.validarExistencia(id, os));
    }


    crearObraSocial(obraSocial) {

        if (!obraSocial || !obraSocial.nombre || !obraSocial.planes) {
            return Promise.reject(new ErrorObraSocialCamposFaltantes(obraSocial));
        }

        return this.obraSocialRepository.buscarPorId(obraSocial.id)
            .then(existente => {
                if (existente) {
                    throw new ErrorObraSocialYaExiste(obraSocial.id);
                }

                return this.obraSocialRepository.crear(obraSocial);
            });
    }

    eliminarObraSocialPorId(id) {
        return this.obraSocialRepository.buscarPorId(id).then((obraSocial) => {
            this.validarExistencia(id, obraSocial);
            return this.obraSocialRepository.eliminarPorId(obraSocial.id);
        });
    }

    actualizarObraSocialPorId(id, obraSocial) {
        return this.obraSocialRepository.actualizarPorId(id, obraSocial)
            .then(obraSocial => this.validarExistencia(id, obraSocial));
    }

    validarExistencia(id, paciente) {
        if (!paciente) {
            throw new ErrorObraSocialNoEncontrado(id);
        }
        return paciente;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

module.exports = obraSocialService;