import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { Paciente } from "../domain/Paciente.js";
import { 
    ErrorEntidadNoProcesable,
    ErrorNoEncontrado,
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste
} from '../errors/pacienteErrors.js';

export class PacienteService
{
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
        .then( paciente => {
            if (!paciente) {
                throw new ErrorNoEncontrado(id);
            }
            return paciente;
        });
    }

    crearPaciente(paciente) {
        if (!paciente || !paciente.usuario || !paciente.nombre || !paciente.dni || !paciente.fechaNacimiento || !paciente.obraSocial || !paciente.plan) {
            return Promise.reject(new ErrorPacienteCamposFaltantes(paciente));
        }
        return this.pacientesRepository.crear(paciente)
        .then(nuevoPaciente => {
             if (!nuevoPaciente) {
                throw new ErrorPacienteYaExiste('El paciente ya existe');
            }
        });
    }

    //ELIMINAR POR ID

    //ACTUALIZAR POR CODIGO
    
}
