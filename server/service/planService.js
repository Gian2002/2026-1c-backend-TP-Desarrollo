import PlanRepository from '../repositories/planRepository.js';
import CoberturaPractica from '../domain/models/CoberturaPractica.js';
import PracticaService from './practicaService.js';

import {
    PlanError,
    ErrorPlanCamposFaltantes,
    ErrorPlanYaExiste,
    ErrorPlanNoEncontrado
} from '../errors/planErrors.js';


class PlanService {
    static _instance;

    constructor({
        planRepository = PlanRepository.instance(),
        practicaService = PracticaService.instance()
    } = {}) {
        this.planRepository = planRepository;
        this.practicaService = practicaService;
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
            return Promise.reject(new PlanError("Faltan campos obligatorios en el plan"));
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

    // Métodos para coberturas prácticas

    obtenerCoberturasPractica(planId) {
        return this.planRepository.obtenerCoberturasPractica(planId)
            .then(coberturas => {
                if (coberturas === null) {
                    throw new ErrorPlanNoEncontrado(planId);
                }

                return coberturas;
            });
    }

    agregarCoberturaPractica(planId, coberturaPractica) {
        if (!coberturaPractica || coberturaPractica.practica === undefined || coberturaPractica.nivel === undefined) {
            return Promise.reject(new ErrorPlanCamposFaltantes(coberturaPractica ?? {}));
        }

        const practicaId = coberturaPractica?.practica?.id ?? coberturaPractica?.practica;

        if (practicaId === undefined || practicaId === null || practicaId === '') {
            return Promise.reject(new PlanError(400, 'El id de la practica es obligatorio.'));
        }

        return this.practicaService.obtenerPracticaPorId(practicaId)
            .then(practica => this.planRepository.obtenerCoberturasPractica(planId)
                .then(coberturas => {
                if (coberturas === null) {
                    throw new ErrorPlanNoEncontrado(planId);
                }

                const existe = coberturas.some(item => String(item?.practica?.id ?? item?.practica) === String(practicaId));

                if (existe) {
                    throw new PlanError(
                        409,
                        `Ya existe una cobertura practica con id ${practicaId} en el plan de id ${planId}.`
                    );
                }

                const nuevaCobertura = new CoberturaPractica(practica, coberturaPractica.nivel);
                return this.planRepository.agregarCoberturaPractica(planId, nuevaCobertura);
            }));
    }

    actualizarCoberturaPractica(planId, practicaId, datos) {
        const practicaIdEnBody = datos?.practica?.id;

        if (practicaIdEnBody !== undefined && String(practicaIdEnBody) !== String(practicaId)) {
            return Promise.reject(
                new PlanError(400, `No se puede cambiar el id de la practica.`)
            );
        }

        return this.planRepository.actualizarCoberturaPractica(planId, practicaId, datos)
            .then(cobertura => {
                if (!cobertura) {
                    throw new PlanError(404, `Cobertura practica con id ${practicaId} no encontrada.`);
                }

                return cobertura;
            });
    }

    eliminarCoberturaPractica(planId, practicaId) {
        return this.planRepository.eliminarCoberturaPractica(planId, practicaId)
            .then(cobertura => {
                if (!cobertura) {
                    throw new PlanError(404, `Cobertura practica con id ${practicaId} no encontrada.`);
                }   

                return cobertura;
            });
    }

    // Métodos para coberturas de especialidades

    obtenerCoberturasEspecialidad(planId) {
        return this.planRepository.obtenerCoberturasEspecialidad(planId)
            .then(coberturas => {
                if (coberturas === null) {
                    throw new ErrorPlanNoEncontrado(planId);
                }

                return coberturas;
            });
    }  

    agregarCoberturaEspecialidad(planId, coberturaEspecialidad) {
        if (!coberturaEspecialidad || coberturaEspecialidad.especialidad === undefined || coberturaEspecialidad.nivel === undefined) {
            return Promise.reject(new ErrorPlanCamposFaltantes(coberturaEspecialidad ?? {}));
        }

        return this.planRepository.obtenerCoberturasEspecialidad(planId)
            .then(coberturas => {
                if (coberturas === null) {
                    throw new ErrorPlanNoEncontrado(planId);
                }

                const existe = coberturas.some(item => String(item?.especialidad?.id ?? item?.especialidad) === String(coberturaEspecialidad.especialidad?.id ?? coberturaEspecialidad.especialidad));

                if (existe) {
                    throw new PlanError(
                        409,
                        `Ya existe una cobertura especialidad con id ${coberturaEspecialidad.especialidad?.id ?? coberturaEspecialidad.especialidad} en el plan de id ${planId}.`
                    );
                }

                const nuevaCobertura = new CoberturaEspecialidad(coberturaEspecialidad.especialidad, coberturaEspecialidad.nivel);
                return this.planRepository.agregarCoberturaEspecialidad(planId, nuevaCobertura);
            });
    }

    actualizarCoberturaEspecialidad(planId, especialidadId, datos) {
        const especialidadIdEnBody = datos?.especialidad?.id;

        if (especialidadIdEnBody !== undefined && String(especialidadIdEnBody) !== String(especialidadId)) {
            return Promise.reject(
                new PlanError(400, `No se puede cambiar el id de la especialidad.`)
            );
        }

        return this.planRepository.actualizarCoberturaEspecialidad(planId, especialidadId, datos)
            .then(cobertura => {
                if (!cobertura) {
                    throw new ErrorPlanNoEncontrado(especialidadId);
                }

                return cobertura;
            });
    }

    eliminarCoberturaEspecialidad(planId, especialidadId) {
        return this.planRepository.eliminarCoberturaEspecialidad(planId, especialidadId)
            .then(cobertura => {
                if (!cobertura) {
                    throw new ErrorPlanNoEncontrado(especialidadId);
                }

                return cobertura;
            });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PlanService; 