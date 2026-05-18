import { practicaService } from '../service/index.js';
import {practicaDTO} from '../dtos/practicaDTO.js';

class PracticaController {
    static _instance;

    constructor({
        practicaService: service = practicaService
    } = {}) {
        this.practicaService = service;
    }

    obtenerPracticas(req, res) {
        return this.practicaService.obtenerPracticas()
            .then(practicas => res.status(200).json(practicas.map(practicaDTO)));
    }

    obtenerPracticaPorId(req, res) {
        return this.practicaService.obtenerPracticaPorId(req.params.id)
            .then(practica => res.status(200).json(practicaDTO(practica)));
    }

    // obtenerPracticaPorCodigo(req, res) {
    //     return this.practicaService.obtenerPracticaPorCodigo(req.params.codigo)
    //         .then(practica => res.status(200).json(practica));
    // }

    crearPractica(req, res) {
        return this.practicaService.crearPractica(req.body)
            .then(practica => res.status(201).json({
                message: `Practica con codigo ${practica.codigo} creada correctamente`,
                data: practicaDTO(practica)
            }));
    }

    actualizarPracticaPorId(req, res) {
        return this.practicaService.actualizarPracticaPorId(req.params.id, req.body)
            .then(practica => res.status(200).json({
                message: `Practica con id ${practica.id} actualizada correctamente`,
                data: practicaDTO(practica)
            }));
    }

    eliminarPracticaPorId(req, res) {
        return this.practicaService.eliminarPracticaPorId(req.params.id)
            .then(practica => res.status(200).json({
                message: `Practica con id ${practica.id} eliminada correctamente`,
                data: practicaDTO(practica)
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default PracticaController;