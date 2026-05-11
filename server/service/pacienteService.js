import PacienteRepository from '../repositories/pacienteRepository.js';
import ObraSocialRepository from '../repositories/obraSocialRepository.js';
import PlanRepository from '../repositories/planRepository.js';
import {
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste,
    ErrorPacienteNoEncontrado
} from '../errors/pacienteErrors.js';

class PacienteService {
    static _instance;

    constructor({
        pacienteRepository = PacienteRepository.instance(),
        planRepository = PlanRepository.instance(),
        obraSocialRepository = ObraSocialRepository.instance()
    } = {}) {
        this.pacienteRepository = pacienteRepository;
        this.obraSocialRepository = obraSocialRepository;
        this.planRepository = planRepository;
    }

    obtenerPacientes() {
        return this.pacienteRepository.obtenerTodos();
    }

    obtenerPacientePorId(id) {
        return this.pacienteRepository.buscarPorId(id)
            .then(paciente => this.validarExistencia(id, paciente));
    }


    crearPaciente(paciente) {

    if (!paciente || !paciente.nombre || !paciente.dni || !paciente.fechaNacimiento) {
        return Promise.reject(new ErrorPacienteCamposFaltantes(paciente));
    }

    return this.pacienteRepository.buscarPorDni(paciente.dni)

    .then(existente => {
        if (existente) {
            throw new ErrorPacienteYaExiste(paciente.dni);
        }

        return this.obraSocialRepository.buscarPorId(paciente.obraSocialId)
            .then(obraSocial => ({ obraSocial }));
    })

    .then(({ obraSocial }) => {

        if (paciente.obraSocialId && !obraSocial) {
            throw new Error("Obra social no encontrada");
        }

        return this.planRepository.buscarPorId(paciente.planId)
            .then(plan => ({ obraSocial, plan }));
    })

    .then(({ obraSocial, plan }) => {

        if (paciente.planId && !plan) {
            throw new Error("Plan no encontrado");
        }

        const pacienteFinal = {
            usuario: paciente.usuario,
            nombre: paciente.nombre,
            dni: paciente.dni,
            fechaNacimiento: paciente.fechaNacimiento,
            obraSocial,
            plan,
            historialEstados: []
        };

        return this.pacienteRepository.crear(pacienteFinal);
    });
    }


    eliminarPacientePorId(id) {
        return this.pacienteRepository.buscarPorId(id).then((paciente) => {
            this.validarExistencia(id, paciente);
            return this.pacienteRepository.eliminarPorId(paciente.id);
        });
    }

   actualizarPacientePorId(id, paciente) {

    //variables
    let obraSocial = null;
    let plan = null;

    return this.pacienteRepository.buscarPorId(id)
        .then(existente => {
            this.validarExistencia(id, existente);
        })

        //obra social
        .then(() => {
            if (!paciente.obraSocialId) return null;

            return this.obraSocialRepository.buscarPorId(paciente.obraSocialId)
                .then(os => {
                    if (!os) throw new Error("Obra social no encontrada");
                    obraSocial = os;
                });
        })

        //plan
        .then(() => {
            if (!paciente.planId) return null;

            return this.planRepository.buscarPorId(paciente.planId)
                .then(p => {
                    if (!p) throw new Error("Plan no encontrado");
                    plan = p;
                });
        })

        //update final
        .then(() => {
            const pacienteActualizado = {
                usuario: paciente.usuario,
                nombre: paciente.nombre,
                dni: paciente.dni,
                fechaNacimiento: paciente.fechaNacimiento,
                obraSocial,
                plan
            };

            return this.pacienteRepository.actualizarPorId(id, pacienteActualizado);
        });
}

    validarExistencia(id, paciente) {
        if (!paciente) {
            throw new ErrorPacienteNoEncontrado(id);
        }
        return paciente;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PacienteService;