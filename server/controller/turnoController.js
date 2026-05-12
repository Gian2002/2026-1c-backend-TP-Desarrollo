import { turnoService } from '../service/index.js';

class TurnoController {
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
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  creado correctamente`,
                data: turno
            }))
    }

    actualizarTurnoPorId(req, res) {
        // console.log('Datos recibidos para actualización:', req.body);
        return this.turnoService.actualizarTurnoPorId(req.params.id, req.body)
            .then(turno => {
                res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  actualizado correctamente`,
                data: turno
                });
            })
    }

    eliminarTurnoPorId(req, res) {
        return this.turnoService.eliminarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  eliminado correctamente`,
                data: turno
            }))
    }

    cancelarTurno(req, res) {

        const { motivo, usuarioId } = req.body;

        return this.turnoService
            .cancelarTurnoPorId(req.params.id, { usuarioId, motivo })
            .then(turno => res.status(200).json({
                message:
                    `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')} cancelado correctamente`,
                data: turno
            }));
    }

    reprogramarTurno(req, res) {

        const { nuevaFechaHora, motivo, usuarioId } = req.body;

        return this.turnoService
            .reprogramarTurnoPorId(req.params.id, { nuevaFechaHora, motivo, usuarioId })
            .then(turno => res.status(200).json({
                message:
                    `Turno reprogramado a ${new Date(turno.fechaHora).toLocaleString('es-AR')}`,
                data: turno
            }));
    }

    obtenerTurnosPorPaciente(req, res) {

        const { id } = req.params;
        const { estado } = req.query;

        return this.turnoService
            .obtenerTurnosPorUsuarioYEstado(
                'paciente',
                id,
                estado
            )
            .then(turnos => res.status(200).json(turnos));
    }

    obtenerTurnosPorMedico(req, res) {

        const { id } = req.params;
        const { estado } = req.query;

        return this.turnoService
            .obtenerTurnosPorUsuarioYEstado(
                'medico',
                id,
                estado
            )
            .then(turnos => res.status(200).json(turnos));
    }

    realizarTurno(req, res) {

        return this.turnoService
            .realizarTurnoPorId(req.params.id)
            .then(turno => res.status(200).json({
                message:
                    `Turno con fecha ${new Date(turno.fechaHora).toLocaleString('es-AR')}  marcado como realizado`,
                data: turno
            }));
    }

    buscarTurnosDisponibles(req, res) {
        const {
            pacienteId,
            medicoId,
            especialidadId,
            practicaId,
            sedeId,
            fechaDesde,
            fechaHasta,
            ordenarPor,
            direccion
        } = req.query;

        return this.turnoService.buscarTurnosDisponibles({
            pacienteId,
            medicoId,
            especialidadId,
            practicaId,
            sedeId,
            fechaDesde,
            fechaHasta,
            ordenarPor,
            direccion
        }).then(resultado => res.status(200).json(resultado));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }


}

export default TurnoController;