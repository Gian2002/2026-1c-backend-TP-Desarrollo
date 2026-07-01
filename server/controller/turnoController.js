import { turnoService } from '../service/index.js';
import { turnoDTO, turnoResumenDTO} from '../dtos/turnoDTO.js';

class TurnoController {
    static _instance;

    constructor({
        turnoService: service = turnoService
    } = {}) {
        this.turnoService = service;
    }

    obtenerTurnos(req, res) {
        return this.turnoService.obtenerTurnos(req.user)
            .then(turnos => res.status(200).json(turnos.map(turnoResumenDTO)));
    }

    obtenerTurnoPorId(req, res) {
        return this.turnoService.obtenerTurnoPorId(req.params.id, req.user)
            .then(turno => res.status(200).json(turnoDTO(turno)));
    }

    crearTurno(req, res) {
        return this.turnoService.crearTurno(req.body, req.user)
            .then(turno => res.status(201).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toISOString()} creado correctamente`,
                data: turnoDTO(turno)
            }))
    }

    actualizarTurnoPorId(req, res) {
        return this.turnoService.actualizarTurnoPorId(req.params.id, req.body, req.user)
            .then(turno => {
                res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toISOString()} actualizado correctamente`,
                data: turnoDTO(turno)
                });
            })
    }

    eliminarTurnoPorId(req, res) {
        return this.turnoService.eliminarTurnoPorId(req.params.id, req.user)
            .then(turno => res.status(200).json({
                message: `Turno con fecha ${new Date(turno.fechaHora).toISOString()} eliminado correctamente`,
                data: turnoResumenDTO(turno)
            }))
    }

    cancelarTurno(req, res) {

        const { motivo, usuarioId } = req.body;

        return this.turnoService
            .cancelarTurnoPorId(req.params.id, { usuarioId, motivo }, req.user)
            .then(turno => res.status(200).json({
                message:
                    `Turno con fecha ${new Date(turno.fechaHora).toISOString()} cancelado correctamente`,
                data: turnoDTO(turno)
            }));
    }

    reprogramarTurno(req, res) {

        const { nuevaFechaHora, motivo, usuarioId } = req.body;

        return this.turnoService
            .reprogramarTurnoPorId(req.params.id, { nuevaFechaHora, motivo, usuarioId }, req.user)
            .then(turno => res.status(200).json({
                message:
                    `Turno reprogramado a ${new Date(turno.fechaHora).toISOString()}`,
                data: turnoResumenDTO(turno)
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
            .then(turnos => res.status(200).json(turnos.map(turnoResumenDTO)));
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
            .then(turnos => res.status(200).json(turnos.map(turnoResumenDTO)));
    }

    realizarTurno(req, res) {

        const { usuarioId } = req.body ?? {};

        return this.turnoService
            .realizarTurnoPorId(req.params.id, { usuarioId }, req.user)
            .then(turno => res.status(200).json({
                message:
                    `Turno con fecha ${new Date(turno.fechaHora).toISOString()} marcado como realizado`,
                data: turnoDTO(turno)
            }));
    }

    aceptarTurno(req, res) {

        const { usuarioId } = req.body ?? {};

        return this.turnoService
            .aceptarTurnoPorId(req.params.id, { usuarioId }, req.user)
            .then(turno => res.status(200).json({
                message:
                    `Turno con fecha ${new Date(turno.fechaHora).toISOString()} aceptado correctamente`,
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
            direccion,
            page,
            pageSize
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
            direccion,
            page,
            pageSize
        }, req.user)
        .then(resultado => res.status(200).json(resultado));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }


}

export default TurnoController;