import PlanRepository from '../repositories/planRepository.js';
import CoberturaPractica from '../domain/models/CoberturaPractica.js';
import CoberturaEspecialidad from '../domain/models/CoberturaEspecialidad.js';
import PracticaRepository from '../repositories/practicaRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';

import {
    PlanError,
    ErrorPlanYaExiste,
    ErrorPlanNoEncontrado,
    ErrorPlanInvalido
} from '../errors/planErrors.js';
import { NivelCobertura } from '../domain/enums/Enums.js';
import {
    nombrePlanSchema,
    nivelCoberturaSchema,
    porcentajeCoberturaSchema
} from '../validators/planValidator.js';


class PlanService {
    static _instance;

    constructor({
        planRepository = PlanRepository.instance(),
        practicaRepository = PracticaRepository.instance(),
        especialidadRepository = EspecialidadRepository.instance()
    } = {}) {
        this.planRepository = planRepository;
        this.practicaRepository = practicaRepository;
        this.especialidadRepository = especialidadRepository;
    }
    obtenerPlanes() {
        return this.planRepository.obtenerTodos();
    }

    obtenerPlanPorId(id) {
        return this.planRepository.buscarPorId(id)
            .then(plan => this.validarExistencia(id, plan));
    }

    validarNombrePlan(plan) {
        if (plan.nombre !== undefined) {
            const resultado = nombrePlanSchema.safeParse(plan.nombre);
            if (!resultado.success) {
                throw new ErrorPlanInvalido(resultado.error.issues);
            }
        }
    }

    validarCobertura(nivel, porcentaje) {
        const resultadoNivel = nivelCoberturaSchema.safeParse(nivel);
        if (!resultadoNivel.success) {
            throw new ErrorPlanInvalido(resultadoNivel.error.issues);
        }

        if (nivel !== NivelCobertura.PARCIAL) return;

        const resultadoPorcentaje = porcentajeCoberturaSchema.safeParse(porcentaje);
        if (!resultadoPorcentaje.success) {
            throw new ErrorPlanInvalido(resultadoPorcentaje.error.issues);
        }
    }

    crearPlan(plan) {

        if (!plan || !plan.nombre) {
            return Promise.reject(new PlanError("Faltan campos obligatorios en el plan"));
        }

        this.validarNombrePlan(plan);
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
        this.validarNombrePlan(plan);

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
        if (!coberturaPractica || coberturaPractica.practicaId === undefined || coberturaPractica.nivel === undefined) {
            return Promise.reject(new PlanError(400, 'Faltan campos requeridos: practicaId, nivel.'));
        }

        const practicaId = coberturaPractica.practicaId;

        if (practicaId === undefined || practicaId === null || practicaId === '') {
            return Promise.reject(new PlanError(400, 'El id de la practica es obligatorio.'));
        }

        try {
            this.validarCobertura(coberturaPractica.nivel, coberturaPractica.porcentajeCobertura);
        } catch (err) {
            return Promise.reject(err);
        }

        return this.practicaRepository.buscarPorId(String(practicaId))
            .then(practica => {
                if (!practica) {
                    throw new PlanError(404, `Practica con id ${practicaId} no encontrada.`);
                }

                return this.planRepository.obtenerCoberturasPractica(planId)
                .then(coberturas => {
                if (coberturas === null) {
                    throw new ErrorPlanNoEncontrado(planId);
                }

                const existe = coberturas.some(item => String(item?.practica?._id ?? item?.practica?.id ?? item?.practica) === String(practicaId));

                if (existe) {
                    throw new PlanError(
                        409,
                        `Ya existe una cobertura practica con id ${practicaId} en el plan de id ${planId}.`
                    );
                }

                const nuevaCobertura = new CoberturaPractica(practica, coberturaPractica.nivel, coberturaPractica.porcentajeCobertura);
                return this.planRepository.agregarCoberturaPractica(planId, nuevaCobertura);
            });
            });
    }

    actualizarCoberturaPractica(planId, practicaId, datos) {
        const practicaIdEnBody = datos?.practicaId;

        if (practicaIdEnBody !== undefined && String(practicaIdEnBody) !== String(practicaId)) {
            return Promise.reject(
                new PlanError(400, `No se puede cambiar el id de la practica.`)
            );
        }

        if (datos?.nivel !== undefined) {
            try {
                this.validarCobertura(datos.nivel, datos.porcentajeCobertura);
            } catch (err) {
                return Promise.reject(err);
            }
        }

        return this.planRepository.actualizarCoberturaPractica(planId, practicaId, {
            idPractica: practicaIdEnBody,
            nivel: datos?.nivel,
            porcentajeCobertura: datos?.porcentajeCobertura
        })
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
        if (!coberturaEspecialidad || coberturaEspecialidad.especialidadId === undefined || coberturaEspecialidad.nivel === undefined) {
            return Promise.reject(new PlanError(400, 'Faltan campos requeridos: especialidadId, nivel.'));
        }

        const especialidadId = coberturaEspecialidad.especialidadId;

        if (especialidadId === undefined || especialidadId === null || especialidadId === '') {
            return Promise.reject(new PlanError(400, 'El id de la especialidad es obligatorio.'));
        }

        try {
            this.validarCobertura(coberturaEspecialidad.nivel, coberturaEspecialidad.porcentajeCobertura);
        } catch (err) {
            return Promise.reject(err);
        }

        return this.especialidadRepository.buscarPorId(String(especialidadId))
            .then(especialidad => {
                if (!especialidad) {
                    throw new PlanError(404, `Especialidad con id ${especialidadId} no encontrada.`);
                }

                return this.planRepository.obtenerCoberturasEspecialidad(planId)
            .then(coberturas => {
                if (coberturas === null) {
                    throw new PlanError(404, `Cobertura especialidad con id ${planId} no encontrada.`);
                }

                const existe = coberturas.some(item => String(item?.especialidad?._id ?? item?.especialidad?.id ?? item?.especialidad) === String(especialidadId));

                if (existe) {
                    throw new PlanError(
                        409,
                        `Ya existe una cobertura especialidad con id ${especialidadId} en el plan de id ${planId}.`
                    );
                }

                const nuevaCobertura = new CoberturaEspecialidad(especialidad, coberturaEspecialidad.nivel, coberturaEspecialidad.porcentajeCobertura);
                return this.planRepository.agregarCoberturaEspecialidad(planId, nuevaCobertura);
            });
            });
    }

    actualizarCoberturaEspecialidad(planId, especialidadId, datos) {
        const especialidadIdEnBody = datos?.especialidadId;

        if (especialidadIdEnBody !== undefined && String(especialidadIdEnBody) !== String(especialidadId)) {
            return Promise.reject(
                new PlanError(400, `No se puede cambiar el id de la especialidad.`)
            );
        }

        if (datos?.nivel !== undefined) {
            try {
                this.validarCobertura(datos.nivel, datos.porcentajeCobertura);
            } catch (err) {
                return Promise.reject(err);
            }
        }

        return this.planRepository.actualizarCoberturaEspecialidad(planId, especialidadId, {
            idEspecialidad: especialidadIdEnBody,
            nivel: datos?.nivel,
            porcentajeCobertura: datos?.porcentajeCobertura
        })
            .then(cobertura => {
                if (!cobertura) {
                    throw new PlanError(404, `Cobertura especialidad con id ${especialidadId} no encontrada.`);
                }

                return cobertura;
            });
    }

    eliminarCoberturaEspecialidad(planId, especialidadId) {
        return this.planRepository.eliminarCoberturaEspecialidad(planId, especialidadId)
            .then(cobertura => {
                if (!cobertura) {
                    throw new PlanError(404, `Cobertura especialidad con id ${especialidadId} no encontrada.`);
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