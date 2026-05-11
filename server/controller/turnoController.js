import { turnoService } from '../service/index.js';

class TurnoController{
    static _instance;

    constructor({
        turnoService: service = turnoService
    } = {}) {
        this.turnoService = service;
    }

    obtenerTurnos(req, res, next) {
        return this.turnoService.obtenerTurnos()
            .then(turno => res.status(200).json(turno))
            .catch(next);
    }

    obtenerTurnoPorId(req, res, next) {
        return this.turnoService.obtenerTurnoPorId(req.params.id)
            .then(turno => res.status(200).json(turno))
            .catch(next);
    }

    crearTurno(req, res, next) {
        return this.turnoService.crearTurno(req.body)
            .then(turno => res.status(201).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  creado correctamente`,
                data: turno
            }))
            .catch(next);
    }

    actualizarTurnoPorId(req, res, next) {
        // console.log('Datos recibidos para actualización:', req.body);
        return this.turnoService.actualizarTurnoPorId(req.params.id, req.body)
            .then(turno => {
                res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  actualizado correctamente`,
                data: turno
                });
            })
            .catch(next);
    }

    eliminarTurnoPorId(req, res, next) {
        return this.turnoService.eliminarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  eliminado correctamente`,
                data: turno
            }))
            .catch(next);
    }

    cancelarTurno(req, res, next) {

    const { motivo } = req.body;

    return this.turnoService
        .cancelarTurnoPorId(
            req.params.id,
            null,
            motivo
        )
        .then(turno => res.status(200).json({
            message:
                `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')} cancelado correctamente`,
            data: turno
        }))
        .catch(next);
    }

   obtenerTurnosPorPaciente(req, res, next) {

    const { id } = req.params;
    const { estado } = req.query;

    return this.turnoService
        .obtenerTurnosPorUsuarioYEstado(
            'paciente',
            id,
            estado
        )
        .then(turnos => res.status(200).json(turnos))
        .catch(next);
}

obtenerTurnosPorMedico(req, res, next) {

    const { id } = req.params;
    const { estado } = req.query;

    return this.turnoService
        .obtenerTurnosPorUsuarioYEstado(
            'medico',
            id,
            estado
        )
        .then(turnos => res.status(200).json(turnos))
        .catch(next);
}

    realizarTurno(req, res, next) {

    return this.turnoService
        .realizarTurnoPorId(req.params.id)
        .then(turno => res.status(200).json({
            message:
                `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  marcado como realizado`,
            data: turno
        }))
        .catch(next);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
    

}

export default TurnoController;