const SedeService = require('../service/sedeService');

class SedeController {

    constructor({
        sedeService = SedeService.instance()
    } = {}) {
        this.sedeService = sedeService;
    }

    obtenerSedes(req, res) {
        return this.sedeService.obtenerSedes(req.params.id)
            .then(sedes => res.status(200).json(sedes));
    }

    obtenerSedePorId(req, res) {
        return this.sedeService.obtenerSedePorId(req.params.id)
            .then(sede => res.status(200).json(sede));
    }

    obtenerSedePorCodigo(req, res) {
        return this.sedeService.obtenerSedePorCodigo(req.params.codigo)
            .then(sede => res.status(200).json(sede));
    }

    crearSede(req, res) {
        return this.sedeService.crearSede(req.body)
            .then(sede => res.status(200).json({
                message: `Sede con codigo ${sede.codigo} creada correctamente`,
                data: sede
            }));
    }

    actualizarSedePorId(req, res) {
        return this.sedeService.actualizarSedePorId(req.params.id, req.body)
            .then(sede => res.status(200).json({
                message:
                    `Sede con codigo ${sede.codigo} actualizada correctamente`,
                data: sede
            }));
    }

    eliminarSedePorId(req, res) {
        return this.sedeService.eliminarSedePorId(req.params.id)
            .then(sede => res.status(200).json({
                message: `Sede con id ${sede.id} eliminada correctamente`,
                data: sede
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = SedeController;