import { especialidadService } from '../service/index.js';
import {especialidadDTO} from '../dtos/especialidadDTO.js';
import { id } from 'zod/locales';

class EspecialidadController {
    static _instance;

    constructor({
        especialidadService: service = especialidadService
    } = {}) {
        this.especialidadService = service;
    }

    obtenerEspecialidades(req, res) {
        return this.especialidadService.obtenerEspecialidades()
            .then(especialidades => res.status(200).json(especialidades.map(especialidadDTO(especialidad))));
    }

    obtenerEspecialidadPorId(req, res) {
        return this.especialidadService.obtenerEspecialidadPorId(req.params.id)
            .then(especialidad => res.status(200).json(especialidadDTO(especialidad)));
    }

    // obtenerEspecialidadPorNombre(req, res) {
    //     return this.especialidadService.obtenerEspecialidadPorNombre(req.params.nombre)
    //         .then(especialidad => res.status(200).json(especialidad));
    // }

    crearEspecialidad(req, res) {
        return this.especialidadService.crearEspecialidad(req.body)
            .then(especialidad => res.status(201).json({
                message: `Especialidad con nombre ${especialidad.nombre} creada correctamente`,
                data: especialidadDTO(especialidad)
            }));
    }

    actualizarEspecialidadPorId(req, res) {
        return this.especialidadService.actualizarEspecialidadPorId(req.params.id, req.body)
            .then(especialidad => res.status(200).json({
                message: `Especialidad con id ${especialidad.id} actualizada correctamente`,
                data: especialidadDTO(especialidad)
            }));
    }

    eliminarEspecialidadPorId(req, res) {
        return this.especialidadService.eliminarEspecialidadPorId(req.params.id)
            .then(especialidad => res.status(200).json({
                message: `Especialidad con id ${especialidad.id} eliminada correctamente`,
                data: especialidadDTO(especialidad)
            }));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default EspecialidadController;
