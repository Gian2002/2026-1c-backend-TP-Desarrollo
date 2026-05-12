import { planService } from '../service/index.js';

class PlanController {

    constructor({
        planService: service = planService
    } = {}) {
        this.planService = service;
    }

    obtenerPlanes(req, res) {
        return this.planService.obtenerPlanes()
            .then(planes => res.status(200).json(planes));
    }

    obtenerPlanPorId(req, res) {
        return this.planService.obtenerPlanPorId(req.params.id)
            .then(plan => res.status(200).json(plan));
    }

    crearPlan(req, res) {
        return this.planService.crearPlan(req.body)
            .then(plan => res.status(201).json({
            message: `Plan con ID ${plan.id} creado correctamente`,
            data: plan
        }));
}

    actualizarPlanPorId(req, res) {
        return this.planService.actualizarPlanPorId(req.params.id, req.body)
            .then(plan => res.status(200).json({
          message: `Plan con ID ${plan.id} actualizado correctamente`,
            data: plan
        }));
}

    eliminarPlanPorId(req, res)
    { return this.planService.eliminarPlanPorId(req.params.id)
            .then(plan => res.status(200).json({
            message: `Plan con ID ${plan.id} eliminado correctamente`,
            data: plan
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
            .then(coberturas => res.status(200).json(coberturas));
    }

    agregarCoberturaPractica(req, res) {
        return this.planService.agregarCoberturaPractica(req.params.id, req.body)
            .then(plan => res.status(201).json({
                message: `Cobertura práctica agregada correctamente al plan ${plan.id}`,
                data: plan
            }));
    }

    actualizarCoberturaPractica(req, res) {
        return this.planService.actualizarCoberturaPractica(req.params.id, req.params.practicaId, req.body)
            .then(cobertura => res.status(200).json({
                message: `Cobertura práctica ${req.params.practicaId} actualizada correctamente en el plan ${req.params.id}`,
                data: cobertura
            }));
    }

    eliminarCoberturaPractica(req, res) {
        return this.planService.eliminarCoberturaPractica(req.params.id, req.params.practicaId)
            .then(cobertura => res.status(200).json({
                message: `Cobertura práctica ${req.params.practicaId} eliminada correctamente del plan ${req.params.id}`,
                data: cobertura
            }));
    }

//////////////////////////////////////////////
    // Métodos para coberturas de especialidad
//////////////////////////////////////////////

    obtenerCoberturasEspecialidadPorPlanId(req, res) {
        return this.planService.obtenerCoberturasEspecialidad(req.params.id)
            .then(coberturas => res.status(200).json(coberturas));
    }

    agregarCoberturaEspecialidad(req, res) {
        return this.planService.agregarCoberturaEspecialidad(req.params.id, req.body)
            .then(plan => res.status(201).json({
                message: `Cobertura especialidad agregada correctamente al plan ${plan.id}`,
                data: plan
            }));
    }

    actualizarCoberturaEspecialidad(req, res) {
        return this.planService.actualizarCoberturaEspecialidad(req.params.id, req.params.especialidadId, req.body)
            .then(cobertura => res.status(200).json({
                message: `Cobertura especialidad ${req.params.especialidadId} actualizada correctamente en el plan ${req.params.id}`,
                data: cobertura
            }));
    }

    eliminarCoberturaEspecialidad(req, res) {
        return this.planService.eliminarCoberturaEspecialidad(req.params.id, req.params.especialidadId)
            .then(cobertura => res.status(200).json({
                message: `Cobertura especialidad ${req.params.especialidadId} eliminada correctamente del plan ${req.params.id}`,
                data: cobertura
            }));
    }
}

export default PlanController;