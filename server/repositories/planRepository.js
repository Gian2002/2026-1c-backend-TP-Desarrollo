import Plan from '../domain/models/Plan.js';
// Para hardcodear algunos planes 
import CoberturaPractica from '../domain/models/CoberturaPractica.js';
import Practica from '../domain/models/Practica.js';
import { NivelCobertura } from '../domain/enums/Enums.js';
import { practicaRepository } from './practicaRepository.js';

class PlanRepository {

    constructor() {
        const practicas = practicaRepository.practicas;

        this.planes = [
            new Plan(
                'Básico',
                [],
                [
                    new CoberturaPractica(
                        practicas[0],
                        NivelCobertura.TOTAL
                    ),
                    new CoberturaPractica(
                        practicas[1],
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
                const cobertura = coberturas.find(item => String(item?.practica?.id) === String(practicaId) || String(item?.practica) === String(practicaId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                cobertura.actualizar(datos);
        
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
                const cobertura = coberturas.find(item => String(item?.practica?.id) === String(practicaId) || String(item?.practica) === String(practicaId)) ?? null;

                if (!cobertura) {
                    return resolve(null);
                }

                const coberturasFiltradas = coberturas.filter(item => String(item?.practica?.id) !== String(practicaId) && String(item?.practica) !== String(practicaId));
                plan.actualizar({ coberturasPractica: coberturasFiltradas });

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

export default PlanRepository;