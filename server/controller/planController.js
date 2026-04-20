const PlanService = require('../service/planService');

class PlanController {

    constructor({
        planService = PlanService.instance()
    } = {}) {
        this.planService = planService;
    }

    obtenerPlanes(req, res) {
        return this.planService.obtenerPlanes(req.params.id)
            .then(planes => res.status(200).json(planes));
    }

    obtenerPlanPorId(req, res) {
        return this.planService.obtenerPlanPorId(req.params.id)
            .then(plan => res.status(200).json(plan));
    }

    crearPlan(req, res) {
        return this.planService.crearPlan(req.body)
            .then(plan => res.status(200).json({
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
}

module.exports = PlanController;