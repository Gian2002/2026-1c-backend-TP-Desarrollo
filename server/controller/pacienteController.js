import PacienteService from '../service/pacienteService.js';

class PacienteController {
    static _instance;

    constructor({
        pacienteService = PacienteService.instance()
    } = {}) {
        this.pacienteService = pacienteService;
    }

    obtenerPacientes(req, res) {
        return this.pacienteService.obtenerPacientes(req.params.id)
            .then(pacientes => res.status(200).json(pacientes));
    }

    obtenerPacientePorId(req, res) {
        return this.pacienteService.obtenerPacientePorId(req.params.id)
            .then(paciente => res.status(200).json(paciente));
    }

    crearPaciente(req, res) {
        return this.pacienteService.crearPaciente(req.body)
            .then(paciente => res.status(200).json({
                message: `Paciente con DNI ${paciente.dni} creado correctamente`,
                data: paciente
            }));
    }

    actualizarPacientePorId(req, res) {
        return this.pacienteService.actualizarPacientePorId(req.params.id, req.body)
            .then(paciente => res.status(200).json({
                message:
                    `Paciente con DNI ${paciente.dni} actualizado correctamente`,
                data: paciente
            }));
    }

    eliminarPacientePorId(req, res) {
        return this.pacienteService.eliminarPacientePorId(req.params.id)
            .then(paciente => res.status(200).json({
                message: `Paciente con DNI ${paciente.dni} eliminado correctamente`,
                data: paciente
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default PacienteController;