import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoService from './medicoService.js';
import SedeService from './sedeService.js';
import PacienteService from './pacienteService.js';
import PracticaService from './practicaService.js';
import NotificacionesManager from '../domain/factories/NotificacionesManager.js';
import CambioEstadoTurnoRepository from '../repositories/cambioEstadoTurnoRepository.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import { fechaHoraSchema } from '../validators/turnoValidator.js';
import { ErrorFechaHoraInvalida } from '../errors/turnoErrors.js';

import {
    ErrorTurnoCamposFaltantes,
    ErrorTurnoYaExiste,
    ErrorTurnoNoEncontrado,
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoSinDisponibilidad,
    ErrorTurnoEstadoInvalido, 
    ErrorTurnoYaCancelado,
    ErrorTurnoYaRealizado,
    ErrorTurnoFueraDeHorario
} from '../errors/turnoErrors.js';

class TurnoService {
    static _instance;

    constructor({
        turnoRepository = TurnoRepository.instance(),
        cambioEstadoTurnoRepository = CambioEstadoTurnoRepository.instance(),
        medicoService = MedicoService.instance(),
        sedeService = SedeService.instance(),
        pacienteService = PacienteService.instance(),
        practicaService = PracticaService.instance(),
        notificacionesManager = NotificacionesManager.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.cambioEstadoTurnoRepository = cambioEstadoTurnoRepository;
        this.medicoService = medicoService;
        this.sedeService = sedeService;
        this.pacienteService = pacienteService;
        this.practicaService = practicaService;
        this.notificacionesManager = notificacionesManager;
    }

    obtenerTurnos() {
        return this.turnoRepository.obtenerTodos();
    }

    obtenerTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id)
            .then(turno => this.validarExistencia(id, turno));
    }

    validarFechaHora(fechaHora) {
    const resultado = fechaHoraSchema.safeParse(fechaHora);
    if (!resultado.success) {
        throw new ErrorFechaHoraInvalida(resultado.error.issues);
    }
    }

    crearTurno(turno) {
        if (!turno || !turno.medico || !turno.paciente || !turno.fechaHora || !turno.practica || !turno.sede || turno.costo === undefined || turno.costo === null) {
            return Promise.reject(new ErrorTurnoCamposFaltantes(turno));
        }

        this.validarFechaHora(turno.fechaHora);

        let validaciones = [
            this.medicoService.obtenerMedicoPorId(turno.medico),
            this.sedeService.obtenerSedePorId(turno.sede),
            this.pacienteService.obtenerPacientePorId(turno.paciente),
            this.practicaService.obtenerPracticaPorId(turno.practica)
        ];

        return Promise.all(validaciones)
            .then(([medico, sede, paciente, practica]) => {

                return this.turnoRepository.buscarPorMedicoYFecha(turno.medico, turno.fechaHora)
                    .then(existente => {
                        if (existente) {
                            throw new ErrorTurnoYaExiste(turno.fechaHora);
                        }
                        this.validarDisponibilidadMedico(medico, turno.fechaHora);
                        return this.turnoRepository.crear({
                            ...turno,
                            medico,
                            sede,
                            paciente,
                            practica
                        });
                    })
                    .then(turnoCreado => {
                        // Notificar al médico de la nueva reserva
                        this.notificacionesManager.notificarReservaTurno(turnoCreado);
                        return turnoCreado;
                    });
            });
    }

    actualizarTurnoPorId(id, datos) {

        if (datos.fechaHora !== undefined) {
        this.validarFechaHora(datos.fechaHora);
        }

        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);

                const medicoId = datos.medico ?? (turno.medico?.id ?? turno.medico);
                const fechaHora = datos.fechaHora ?? turno.fechaHora;
                const estadoAnterior = turno.estado;

                return Promise.all([
                    datos.medico !== undefined
                        ? this.medicoService.obtenerMedicoPorId(datos.medico)
                        : Promise.resolve(undefined),
                    datos.sede !== undefined
                        ? this.sedeService.obtenerSedePorId(datos.sede)
                        : Promise.resolve(undefined),
                    datos.paciente !== undefined
                        ? this.pacienteService.obtenerPacientePorId(datos.paciente)
                        : Promise.resolve(undefined),
                    datos.practica !== undefined
                        ? this.practicaService.obtenerPracticaPorId(datos.practica)
                        : Promise.resolve(undefined)
                ]).then(([medico, sede, paciente, practica]) => {
                    const datosEnriquecidos = { ...datos };
                    if (medico !== undefined) datosEnriquecidos.medico = medico;
                    if (sede !== undefined) datosEnriquecidos.sede = sede;
                    if (paciente !== undefined) datosEnriquecidos.paciente = paciente;
                    if (practica !== undefined) datosEnriquecidos.practica = practica;

                    if (datos.medico || datos.fechaHora) {
                        return this.turnoRepository.buscarPorMedicoYFecha(medicoId, fechaHora)
                            .then(existente => {
                                if (existente && String(existente.id) !== String(id)) {
                                    throw new ErrorTurnoYaExiste(fechaHora);
                                }
                                const medicoParaValidar = medico ?? turno.medico;
                                this.validarDisponibilidadMedico(medicoParaValidar, fechaHora);
                                return this.turnoRepository.actualizarPorId(id, datosEnriquecidos);
                            });
                    }

                    return this.turnoRepository.actualizarPorId(id, datosEnriquecidos);
                })
                .then(turnoActualizado => {
                    // Notificar al paciente si el turno fue confirmado
                    if (datos.estado === EstadoTurno.CONFIRMADO && estadoAnterior !== EstadoTurno.CONFIRMADO) {
                        this.notificacionesManager.notificarAceptacionTurno(turnoActualizado);
                    }
                    // Si cambió la fecha de un turno confirmado, actualizar el recordatorio asociado
                    if (datos.fechaHora !== undefined && (turnoActualizado.estado === EstadoTurno.CONFIRMADO || estadoAnterior === EstadoTurno.CONFIRMADO)) {
                        this.notificacionesManager.actualizarRecordatorioTurno(turnoActualizado);
                    }
                    return turnoActualizado;
                });
            });
    }

    eliminarTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);
            return this.turnoRepository.eliminarPorId(turno.id);
        });
    }

    cancelarTurnoPorId(id, solicitante) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);

            const fechaAhora = new Date();
            const fechaTurno = new Date(turno.fechaHora);

            const diferenciaHoraria =
                (fechaTurno - fechaAhora) / (1000 * 60 * 60);

            if (diferenciaHoraria < 1) {
                throw new ErrorTurnoCancelacionInvalida();
            }

            return this.turnoRepository.cancelarPorId(turno.id)
                .then(turnoCancelado => {
                    // Solicitante debe ser 'paciente' o 'medico' (o el rol que correspondan)
                    this.notificacionesManager.notificarCancelacionTurno(turnoCancelado, solicitante);
                    return turnoCancelado;
                });
        });
}

    validarExistencia(id, turno) {
        if (!turno) {
            throw new ErrorTurnoNoEncontrado(id);
        }
        return turno;
    }

    validarDisponibilidadMedico(medico, fechaHora) {
        const fechaTurno = new Date(fechaHora);
        // console.log('Fecha del turno:', fechaTurno);
        const diaSemana = fechaTurno.getDay();
        // console.log('Día de semana del turno:', diaSemana);
        const horaTurno = fechaTurno.getHours() * 60 + fechaTurno.getMinutes();
        // console.log('Hora del turno:', horaTurno / 60);
        // console.log('Hora del turno en minutos:', horaTurno);

        const tieneDisponibilidad = medico.disponibilidades.some(d => {
            const horaDesde = parseInt(d.horaDesde.split(':')[0]) * 60 + parseInt(d.horaDesde.split(':')[1]);
            const horaHasta = parseInt(d.horaHasta.split(':')[0]) * 60 + parseInt(d.horaHasta.split(':')[1]);
            // console.log(`Disponibilidad: ${d.diaSemana} de ${d.horaDesde} a ${d.horaHasta} (en minutos: ${horaDesde} a ${horaHasta})`);
            return d.diaSemana === diaSemana &&
                horaTurno >= horaDesde &&
                horaTurno <= horaHasta;
        });

        if (!tieneDisponibilidad) {
            throw new ErrorTurnoSinDisponibilidad(fechaHora);
        }
    }

    validarSolapamiento(turnosDelDia, fechaHora, duracionEnMins) {
        const inicioNuevo = new Date(fechaHora).getTime();
        const finNuevo = inicioNuevo + duracionEnMins * 60 * 1000;

        const seSolapa = turnosDelDia.some(t => {
            const inicioExistente = new Date(t.fechaHora).getTime();
            const duracion = typeof t.practica === 'object'
                ? (t.practica?.duracionTurnoEnMins ?? duracionEnMins)
                : duracionEnMins;
            const finExistente = inicioExistente + duracion * 60 * 1000;

            return inicioNuevo < finExistente && finNuevo > inicioExistente;
        });

        if (seSolapa) {
            throw new ErrorTurnoYaExiste(fechaHora);
        }
    }

    filtrarTurnosPorEstado(turnos, estado) {

    const ahora = new Date();

    const filtros = {

        futuros: t =>
            new Date(t.fechaHora) > ahora &&
            t.estado !== EstadoTurno.CANCELADO,

        cancelados: t =>
            t.estado === EstadoTurno.CANCELADO,

        realizados: t =>
            t.estado === EstadoTurno.REALIZADO,

        en_curso: t =>
            t.estado === EstadoTurno.EN_CURSO
    };

    return filtros[estado]
        ? turnos.filter(filtros[estado])
        : turnos;
}

   obtenerTurnosPorUsuarioYEstado(tipo, usuarioId, estado) {

    return this.turnoRepository
        .buscarPorUsuario(tipo, usuarioId)
        .then(turnos =>
            this.filtrarTurnosPorEstado(turnos, estado)
        );
}

realizarTurnoPorId(id, usuario = null) {

    return this.turnoRepository.buscarPorId(id)
        .then(turno => {

            this.validarExistencia(id, turno);

            const ahora = new Date();
            const fechaTurno = new Date(turno.fechaHora);
            const diferenciaHoras = (ahora - fechaTurno) / (1000 * 60 * 60);

            if (fechaTurno > ahora || diferenciaHoras > 48) {
                    throw new ErrorTurnoFueraDeHorario();
            }
            
            return this.registrarCambioEstado(
                turno,
                EstadoTurno.REALIZADO,
                usuario,
                'Turno realizado'
            );
        });
}

registrarCambioEstado(turno, nuevoEstado, usuario = null, motivo = '') {

    const cambioEstado = turno.actualizarEstado(
        nuevoEstado,
        usuario,
        motivo
    );

    return Promise.all([
        this.turnoRepository.actualizarPorId(
            turno.id,
            {
                estado: turno.estado,
                historialEstados: turno.historialEstados
            }
        ),
        this.cambioEstadoTurnoRepository.crear(cambioEstado)
    ]).then(() => turno);
}

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoService;