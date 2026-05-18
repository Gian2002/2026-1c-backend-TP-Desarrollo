import ObraSocialRepository from '../repositories/obraSocialRepository.js';
import PlanRepository from '../repositories/planRepository.js';
import {
    ErrorObraSocialCamposFaltantes,
    ErrorObraSocialYaExiste,
    ErrorObraSocialNoEncontrado,
    ErrorObraSocialInvalida
} from '../errors/obraSocialErrors.js';
import { nombreObraSocialSchema } from '../validators/obraSocialValidator.js';

class ObraSocialService {
    static _instance;

    constructor({
        obraSocialRepository = ObraSocialRepository.instance(),
        planRepository = PlanRepository.instance()
    } = {}) {
        this.obraSocialRepository = obraSocialRepository;
        this.planRepository = planRepository;
    }

    obtenerObrasSociales() {
        return this.obraSocialRepository.obtenerTodos();
    }

    obtenerObraSocialPorId(id) {
        return this.obraSocialRepository.buscarPorId(id)
            .then(os => this.validarExistencia(id, os));
    }


    validarNombreObraSocial(obraSocial) {
        if (obraSocial.nombre !== undefined) {
            const resultado = nombreObraSocialSchema.safeParse(obraSocial.nombre);
            if (!resultado.success) {
                throw new ErrorObraSocialInvalida(resultado.error.issues);
            }
        }
    }

    crearObraSocial(obraSocial) {

    if (!obraSocial || !obraSocial.nombre) {
        return Promise.reject(new ErrorObraSocialCamposFaltantes(obraSocial));
    }

    this.validarNombreObraSocial(obraSocial);

    const planesIds = obraSocial.planesIds || [];

    return this.obraSocialRepository.buscarPorId(obraSocial.id)
        .then(existente => {
            if (existente) {
                throw new ErrorObraSocialYaExiste(obraSocial.id);
            }

            return Promise.all(
                planesIds.map(id =>
                    this.planRepository.buscarPorId(id)
                )
            );
        })

        .then(planes => {

            const planesValidos = planes.filter(p => p);

            if (planesIds.length !== planesValidos.length) {
                throw new Error("Uno o más planes no existen");
            }

            return this.obraSocialRepository.crear({
                nombre: obraSocial.nombre,
                planes: planesValidos
            });
        });
    }

    eliminarObraSocialPorId(id) {
        return this.obraSocialRepository.buscarPorId(id).then((obraSocial) => {
            this.validarExistencia(id, obraSocial);
            return this.obraSocialRepository.eliminarPorId(obraSocial.id);
        });
    }

    actualizarObraSocialPorId(id, obraSocial) {
        this.validarNombreObraSocial(obraSocial);

        return this.obraSocialRepository.actualizarPorId(id, obraSocial)
            .then(obraSocial => this.validarExistencia(id, obraSocial));
    }

    validarExistencia(id, paciente) {
        if (!paciente) {
            throw new ErrorObraSocialNoEncontrado(id);
        }
        return paciente;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    agregarPlanAObraSocial(obraSocialId, planId) {

    return this.planRepository.buscarPorId(planId)
        .then(plan => {

            if (!plan) {
                throw new Error("Plan no encontrado");
            }

            return this.obraSocialRepository.agregarPlanAObraSocial(
                obraSocialId,
                plan
            );
        })
        .then(os => this.validarExistencia(obraSocialId, os));
    }

    eliminarPlanDeObraSocial(id, planId) {

    return this.planRepository.buscarPorId(planId)
        .then(plan => {
            if (!plan) {
                throw new Error("Plan no encontrado");
            }

            return this.obraSocialRepository.eliminarPlanDeObraSocial(id, plan.id);
        });
}
}

export default ObraSocialService;