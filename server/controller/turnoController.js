import TurnoService from '../service/turnoService.js';

class TurnoController{
    static _instance;

    constructor({
        turnoService = TurnoService.instance()
    } = {}) {
        this.turnoService = turnoService;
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

    eliminarTurno(req, res) {
        return this.turnoService.eliminarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${turno.fechaHora} eliminado correctamente`,
                data: turno
            }));
    }

    cancelarTurno(req, res) {
        return this.turnoService.cancelarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${turno.fechaHora} cancelado correctamente`,
                data: turno
            }));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
    
}

export default TurnoController;