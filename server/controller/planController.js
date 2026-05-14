import { planService } from '../service/index.js';
import { planDTO } from '../dtos/planDTO.js';
import {coberturaEspecialidadDTO, coberturaPracticaDTO} from '../dtos/coberturaDTO.js';


class PlanController {

    constructor({
        planService: service = planService
    } = {}) {
        this.planService = service;
    }

    obtenerPlanes(req, res) {
        return this.planService.obtenerPlanes()
            .then(planes => res.status(200).json(planes.map(planDTO)));
    }

    obtenerPlanPorId(req, res) {
        return this.planService.obtenerPlanPorId(req.params.id)
            .then(plan => res.status(200).json(planDTO(plan)));
    }

    crearPlan(req, res) {
        return this.planService.crearPlan(req.body)
            .then(plan => res.status(201).json({
            message: `Plan con ID ${plan.id} creado correctamente`,
            data: planDTO(plan)
        }));
}

    actualizarPlanPorId(req, res) {
        return this.planService.actualizarPlanPorId(req.params.id, req.body)
            .then(plan => res.status(200).json({
          message: `Plan con ID ${plan.id} actualizado correctamente`,
            data: planDTO(plan)
        }));
}

    eliminarPlanPorId(req, res)
    { return this.planService.eliminarPlanPorId(req.params.id)
            .then(plan => res.status(200).json({
            message: `Plan con ID ${plan.id} eliminado correctamente`,
            data: planDTO(plan)
        }));
    }

    static instance() {
    this._instance ||= new this();

    return this._instance;
    }

//////////////////////////////////////////////
    // Métodos para coberturas prácticas
//////////////////////////////////////////////

    obtenerCoberturasPracticaPorPlanId(req, res) {
        return this.planService.obtenerCoberturasPractica(req.params.id)
            .then(coberturas => res.status(200).json(coberturaPracticaDTO));
    }

    agregarCoberturaPractica(req, res) {
        return this.planService.agregarCoberturaPractica(req.params.id, req.body)
            .then(plan => res.status(201).json({
                message: `Cobertura práctica agregada correctamente al plan ${plan.id}`,
                data: planDTO(plan)
            }));
    }

    actualizarCoberturaPractica(req, res) {
        return this.planService.actualizarCoberturaPractica(req.params.id, req.params.practicaId, req.body)
            .then(cobertura => res.status(200).json({
                message: `Cobertura práctica ${req.params.practicaId} actualizada correctamente en el plan ${req.params.id}`,
                data: coberturaPracticaDTO(cobertura)
            }));
    }

    eliminarCoberturaPractica(req, res) {
        return this.planService.eliminarCoberturaPractica(req.params.id, req.params.practicaId)
            .then(cobertura => res.status(200).json({
                message: `Cobertura práctica ${req.params.practicaId} eliminada correctamente del plan ${req.params.id}`,
                data: coberturaPracticaDTO(cobertura)
            }));
    }

//////////////////////////////////////////////
    // Métodos para coberturas de especialidad
//////////////////////////////////////////////

    obtenerCoberturasEspecialidadPorPlanId(req, res) {
        return this.planService.obtenerCoberturasEspecialidad(req.params.id)
            .then(coberturas => res.status(200).json(coberturas.map(coberturaEspecialidadDTO)));
    }

    agregarCoberturaEspecialidad(req, res) {
        return this.planService.agregarCoberturaEspecialidad(req.params.id, req.body)
            .then(plan => res.status(201).json({
                message: `Cobertura especialidad agregada correctamente al plan ${plan.id}`,
                data: planDTO(plan)
            }));
    }

    actualizarCoberturaEspecialidad(req, res) {
        return this.planService.actualizarCoberturaEspecialidad(req.params.id, req.params.especialidadId, req.body)
            .then(cobertura => res.status(200).json({
                message: `Cobertura especialidad ${req.params.especialidadId} actualizada correctamente en el plan ${req.params.id}`,
                data: coberturaEspecialidadDTO(cobertura)
            }));
    }

    eliminarCoberturaEspecialidad(req, res) {
        return this.planService.eliminarCoberturaEspecialidad(req.params.id, req.params.especialidadId)
            .then(cobertura => res.status(200).json({
                message: `Cobertura especialidad ${req.params.especialidadId} eliminada correctamente del plan ${req.params.id}`,
                data: coberturaEspecialidadDTO(cobertura)
            }));
    }
}

export default PlanController;