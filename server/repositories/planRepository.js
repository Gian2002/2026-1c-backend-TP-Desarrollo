import Plan from '../domain/models/Plan.js';
// Para hardcodear algunos planes 
import CoberturaPractica from '../domain/models/CoberturaPractica.js';
import CoberturaEspecialidad from '../domain/models/CoberturaEspecialidad.js';
import { NivelCobertura } from '../domain/enums/Enums.js';

class PlanRepository {

    constructor() {

        this.planes = [
            new Plan(
                'Básico',
                [
                    new CoberturaEspecialidad(
                        "1",
                        NivelCobertura.TOTAL
                    ),
                    new CoberturaEspecialidad(
                        "2",
                        NivelCobertura.PARCIAL
                    )
                ],
                [
                    new CoberturaPractica(
                        "1",
                        NivelCobertura.TOTAL
                    ),
                    new CoberturaPractica(
                        "2",
                        NivelCobertura.PARCIAL
                    )
                ]
            ),
            new Plan('Premium', [], [])
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes);
            });
        });
    }

    crear(plan) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const nuevoPlan = new Plan(plan.nombre, plan.coberturasEspecialidad, plan.coberturasPractica);
                this.planes.push(nuevoPlan);
                resolve(nuevoPlan);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes.find(p => String(p.id) === String(id)) ?? null);
            });
        });
    }

    buscarPorNombre(nombre) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes.find(p => p.nombre === nombre) ?? null);
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(plan => {

                    if (!plan || !datos) {
                        return resolve(null);
                    }

                    plan.actualizar(datos);

                    resolve(plan);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.planes.find(
                    p => String(p.id) === String(id)
                );

                this.planes = this.planes.filter(
                    p => String(p.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }

    // Logica para coberturas prácticas

    obtenerCoberturasPractica(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(id)) ?? null;
                resolve(plan ? (plan.coberturasPractica ?? []) : null);
            });
        });
    }

    agregarCoberturaPractica(planId, coberturaPractica) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const coberturas = plan.coberturasPractica ?? [];
                coberturas.push(coberturaPractica);
                plan.actualizar({ coberturasPractica: coberturas });

                resolve(plan);
            });
        });
    }

    actualizarCoberturaPractica(planId, practicaId, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const coberturas = plan.coberturasPractica ?? [];
                const cobertura = coberturas.find(item => String(obtenerPracticaIdCobertura(item)) === String(practicaId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                if (typeof cobertura.actualizar === 'function') {
                    cobertura.actualizar(datos);
                } else {
                    if (datos.idPractica !== undefined) cobertura.practicaId = datos.idPractica;
                    if (datos.nivel !== undefined) cobertura.nivel = datos.nivel;
                }
        
                resolve(cobertura);
            });
        });
    }
    
    eliminarCoberturaPractica(planId, practicaId) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const coberturas = plan.coberturasPractica ?? [];
                const cobertura = coberturas.find(item => String(obtenerPracticaIdCobertura(item)) === String(practicaId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                const coberturasFiltradas = coberturas.filter(item => String(obtenerPracticaIdCobertura(item)) !== String(practicaId));
                plan.actualizar({ coberturasPractica: coberturasFiltradas });

                resolve(cobertura);
            });
        });
    }

    // Métodos para coberturas de especialidades

    obtenerCoberturasEspecialidad(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(id)) ?? null;
                resolve(plan ? (plan.coberturasEspecialidad ?? []) : null);
            });
        });
    }

    agregarCoberturaEspecialidad(planId, coberturaEspecialidad) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const especialidades = plan.coberturasEspecialidad ?? [];
                especialidades.push(coberturaEspecialidad);
                plan.actualizar({ coberturasEspecialidad: especialidades });

                resolve(plan);
            });
        });
    }

    actualizarCoberturaEspecialidad(planId, especialidadId, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const coberturas = plan.coberturasEspecialidad ?? [];
                const cobertura = coberturas.find(item => String(obtenerEspecialidadIdCobertura(item)) === String(especialidadId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                if (typeof cobertura.actualizar === 'function') {
                    cobertura.actualizar(datos);
                } else {
                    if (datos.idEspecialidad !== undefined) cobertura.especialidadId = datos.idEspecialidad;
                    if (datos.nivel !== undefined) cobertura.nivel = datos.nivel;
                }

                resolve(cobertura);
            });
        });
    }

    eliminarCoberturaEspecialidad(planId, especialidadId) {
        return new Promise((resolve) => {
            asincronico(() => {
                const plan = this.planes.find(p => String(p.id) === String(planId)) ?? null;

                if (!plan) {
                    return resolve(null);
                }

                const coberturas = plan.coberturasEspecialidad ?? [];
                const cobertura = coberturas.find(item => String(obtenerEspecialidadIdCobertura(item)) === String(especialidadId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                const coberturasFiltradas = coberturas.filter(item => String(obtenerEspecialidadIdCobertura(item)) !== String(especialidadId));
                plan.actualizar({ coberturasEspecialidad: coberturasFiltradas });

                resolve(cobertura);
            });
        });
    }

    static _instance;

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}


//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

function obtenerPracticaIdCobertura(cobertura) {
    return cobertura?.idPractica ?? cobertura?.practicaId ?? cobertura?.toJSON?.().practicaID ?? cobertura?.practica;
}

function obtenerEspecialidadIdCobertura(cobertura) {
    return cobertura?.idEspecialidad ?? cobertura?.especialidadId ?? cobertura?.toJSON?.().especialidadID ?? cobertura?.especialidad;
}

export default PlanRepository;