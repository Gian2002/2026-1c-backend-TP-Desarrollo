const PlanRepository = require('../repositories/planRepository');

const {
  ErrorPlanCamposFaltantes,
  ErrorPlanYaExiste,
  ErrorPlanNoEncontrado
} = require('../errors/planErrors');

class PlanService {
  constructor({
    planRepository = new PlanRepository()
  } = {}) {
    this.planRepository = planRepository;
  }

    obtenerPlanes() {
        return this.planRepository.obtenerTodos();
    }

    obtenerPlanPorId(id) {
        return this.planRepository.buscarPorId(id)
        .then(plan => this.validarExistencia(id, plan));
    }

    crearPlan(plan) {

    if (!plan || !plan.nombre) {
        return Promise.reject(new Error("Faltan campos obligatorios en el plan"));
    }
/*
    return this.planRepository.buscarPorId(plan.id)
        .then(existente => {
            if (existente) {
                throw new ErrorPlanYaExiste(plan.id);
            }

            return this.planRepository.crear(plan);
        });
*/
    return this.planRepository.buscarPorNombre(plan.nombre)
        .then(existente => {
            if (existente) {
                throw new ErrorPlanYaExiste(plan.nombre);
            }

            return this.planRepository.crear(plan);
        });
    }

    eliminarPlanPorId(id) {
        return this.planRepository.buscarPorId(id).then((plan) => {
        this.validarExistencia(id, plan);
        return this.planRepository.eliminarPorId(plan.id);
    });
    }  

    actualizarPlanPorId(id, plan) {
        return this.planRepository.actualizarPorId(id, plan)
            .then(plan => this.validarExistencia(id, plan));
    }

    validarExistencia(id, plan) {
        if (!plan) {
            throw new ErrorPlanNoEncontrado(id);
        }
        return plan;
    }

    static instance() {
    this._instance ||= new this();
    return this._instance;
    }
    
}

module.exports = PlanService;