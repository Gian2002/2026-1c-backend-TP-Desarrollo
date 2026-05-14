import { sedeService } from '../service/index.js';
import {sedeDTO} from '../dtos/sedeDTO.js';

class SedeController {
    static _instance;

    constructor({
        sedeService: service = sedeService
    } = {}) {
        this.sedeService = service;
    }

    obtenerSedes(req, res) {
        return this.sedeService.obtenerSedes()
            .then(sedes => res.status(200).json(sedes.map(sedeDTO)));
    }

    obtenerSedePorId(req, res) {
        return this.sedeService.obtenerSedePorId(req.params.id)
            .then(sede => res.status(200).json(sedeDTO(sede)));
    }

    // obtenerSedePorNombre(req, res) {
    //     return this.sedeService.obtenerSedePorNombre(req.params.nombre)
    //         .then(sede => res.status(200).json(sede));
    // }

    crearSede(req, res) {
        return this.sedeService.crearSede(req.body)
            .then(sede => res.status(201).json({
                message: `Sede con nombre ${sede.nombre} creada correctamente`,
                data: sedeDTO(sede)
            }));
    }

    actualizarSedePorId(req, res) {
        return this.sedeService.actualizarSedePorId(req.params.id, req.body)
            .then(sede => res.status(200).json({
                message:`Sede con id ${sede.id} actualizada correctamente`,
                data: sedeDTO(sede)
            }));
    }

    eliminarSedePorId(req, res) {
        return this.sedeService.eliminarSedePorId(req.params.id)
            .then(sede => res.status(200).json({
                message: `Sede con id ${sede.id} eliminada correctamente`,
                data: sedeDTO(sede)
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default SedeController;