import { pacienteService } from '../service/index.js';
import { pacienteResumenDTO } from '../dtos/pacienteDTO.js';
import { pacienteDTO } from '../dtos/pacienteDTO.js';

class PacienteController {
    static _instance;

    constructor({
        pacienteService: service = pacienteService
    } = {}) {
        this.pacienteService = service;
    }

    obtenerPacientes(req, res) {
    return this.pacienteService.obtenerPacientes()
        .then(pacientes =>
            res.status(200).json(
                pacientes.map(pacienteResumenDTO)
            )
        );
    }

    obtenerPacientePorId(req, res) {
    return this.pacienteService.obtenerPacientePorId(req.params.id, req.user)
        .then(paciente =>
            res.status(200).json(
                pacienteDTO(paciente)
            )
        );
    }

    crearPaciente(req, res) {
        return this.pacienteService.crearPaciente(req.body)
            .then(paciente => {
        return res.status(201).json({
        message: `Paciente con DNI ${paciente?.dni} creado correctamente`,
        data: pacienteDTO(paciente)
    });
});}

    actualizarPacientePorId(req, res) {
        return this.pacienteService.actualizarPacientePorId(req.params.id, req.body, req.user)
            .then(paciente => res.status(200).json({
                message:
                    `Paciente con DNI ${paciente.dni} actualizado correctamente`,
                data: pacienteDTO(paciente)
            }));
    }

    eliminarPacientePorId(req, res) {
        return this.pacienteService.eliminarPacientePorId(req.params.id)
            .then(paciente => res.status(200).json({
                message: `Paciente con DNI ${paciente.dni} eliminado correctamente`,
                data: pacienteDTO(paciente)
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default PacienteController;