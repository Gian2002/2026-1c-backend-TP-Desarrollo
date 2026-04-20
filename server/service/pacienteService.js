import PacientesRepository from '../repositories/pacientesRepository.js';
import {
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste,
    ErrorPacienteNoEncontrado
} from '../errors/pacienteErrors.js';

class PacienteService {
    static _instance;

    constructor({
        pacientesRepository = new PacientesRepository()
    } = {}) {
        this.pacientesRepository = pacientesRepository;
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
            return Promise.reject(new ErrorPacienteCamposFaltantes(paciente));
        }

        return this.pacientesRepository.buscarPorDni(paciente.dni)
            .then(existente => {
                if (existente) {
                    throw new ErrorPacienteYaExiste(paciente.dni);
                }

                return this.pacientesRepository.crear(paciente);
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