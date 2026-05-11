import { turnoService } from '../service/index.js';

class TurnoController{
    static _instance;

    constructor({
        turnoService: service = turnoService
    } = {}) {
        this.turnoService = service;
    }

    obtenerTurnos(req, res) {
        return this.turnoService.obtenerTurnos()
            .then(turno => res.status(200).json(turno));
    }

    obtenerTurnoPorId(req, res) {
        return this.turnoService.obtenerTurnoPorId(req.params.id)
            .then(turno => res.status(200).json(turno));
    }

    crearTurno(req, res) {
        return this.turnoService.crearTurno(req.body)
            .then(turno => res.status(201).json({
                message: `Turno con fecha ${turno.fechaHora} creado correctamente`,
                data: turno
            }));
    }

    actualizarTurnoPorId(req, res) {
        return this.turnoService.actualizarTurnoPorId(req.params.id, req.body)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${turno.fechaHora} actualizado correctamente`,
                data: turno
            }));
    }

    eliminarTurnoPorId(req, res) {
        return this.turnoService.eliminarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${turno.fechaHora} eliminado correctamente`,
                data: turno
            }));
    }

    cancelarTurno(req, res) {
        return this.turnoService.cancelarTurnoPorId(req.params.id, req.body.solicitante)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${turno.fechaHora} cancelado correctamente`,
                data: turno
            }));
    }

    obtenerTurnosPorPaciente(req, res) {
    const { id } = req.params;
    const { estado } = req.query;

    return this.turnoService
        .obtenerTurnosPorPacienteYEstado(id, estado)
        .then(turnos => res.status(200).json(turnos))
        .catch(err => res.status(500).json({ error: err.message }));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
    
}

export default TurnoController;