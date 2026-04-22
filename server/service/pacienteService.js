import PacientesRepository from '../repositories/pacientesRepository.js';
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
        pacientesRepository = PacientesRepository.instance(),
        planRepository = PlanRepository.instance(),
        obraSocialRepository = ObraSocialRepository.instance()
    } = {}) {
        this.pacientesRepository = pacientesRepository;
        this.obraSocialRepository = obraSocialRepository;
        this.planRepository = planRepository;
    }

    obtenerPacientes() {
        return this.pacientesRepository.obtenerTodos();
    }

    obtenerPacientePorId(id) {
        return this.pacientesRepository.buscarPorId(id)
            .then(paciente => this.validarExistencia(id, paciente));
    }


    crearPaciente(paciente) {

    if (!paciente || !paciente.nombre || !paciente.dni || !paciente.fechaNacimiento) {
        throw new ErrorPacienteCamposFaltantes(paciente);
    }

    return this.pacientesRepository.buscarPorDni(paciente.dni)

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

        return this.pacientesRepository.crear(pacienteFinal);
    });
    }


    eliminarPacientePorId(id) {
        return this.pacientesRepository.buscarPorId(id).then((paciente) => {
            this.validarExistencia(id, paciente);
            return this.pacientesRepository.eliminarPorId(paciente.id);
        });
    }

    actualizarPacientePorId(id, paciente) {
        return this.pacientesRepository.actualizarPorId(id, paciente)
            .then(paciente => this.validarExistencia(id, paciente));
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