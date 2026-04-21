import SedeService from '../service/sedeService.js';

class SedeController {
    static _instance;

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

    // obtenerSedePorNombre(req, res) {
    //     return this.sedeService.obtenerSedePorNombre(req.params.nombre)
    //         .then(sede => res.status(200).json(sede));
    // }

    crearSede(req, res) {
        return this.sedeService.crearSede(req.body)
            .then(sede => res.status(200).json({
                message: `Sede con nombre ${sede.nombre} creada correctamente`,
                data: sede
            }));
    }

    actualizarSedePorId(req, res) {
        return this.sedeService.actualizarSedePorId(req.params.id, req.body)
            .then(sede => res.status(200).json({
                message:`Sede con id ${sede.id} actualizada correctamente`,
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

export default SedeController;