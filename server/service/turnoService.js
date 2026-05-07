import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoService from './medicoService.js';
import SedeService from './sedeService.js';
import PacienteService from './pacienteService.js';
import PracticaService from './practicaService.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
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
        medicoService = MedicoService.instance(),
        sedeService = SedeService.instance(),
        pacienteService = PacienteService.instance(),
        practicaService = PracticaService.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.medicoService = medicoService;
        this.sedeService = sedeService;
        this.pacienteService = pacienteService;
        this.practicaService = practicaService;
    }

    obtenerTurnos() {
        return this.turnoRepository.obtenerTodos();
    }

    obtenerTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id)
            .then(turno => this.validarExistencia(id, turno));
    }

    crearTurno(turno) {

        if (!turno || !turno.medico || !turno.paciente || !turno.fechaHora || !turno.practica || !turno.sede || turno.costo === undefined || turno.costo === null) {
            throw new ErrorTurnoCamposFaltantes(turno);
        }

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
                    });
            });
    }

    actualizarTurnoPorId(id, datos) {
        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);

                const medicoId = datos.medico ?? (turno.medico?.id ?? turno.medico);
                const fechaHora = datos.fechaHora ?? turno.fechaHora;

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
                });
            });
    }

    eliminarTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);
            return this.turnoRepository.eliminarPorId(turno.id);
        });
    }

    cancelarTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);

             this.validarCambioEstado(
                turno,
                EstadoTurno.CANCELADO
            );

            const fechaAhora = new Date();
            const fechaTurno = new Date(turno.fechaHora);
            const diferenciaHoraria = (fechaTurno - fechaAhora) / (1000 * 60 * 60);

            if (diferenciaHoraria < 1) {
                throw new ErrorTurnoCancelacionInvalida();
            }

            return this.turnoRepository.actualizarEstadoPorId(
                    turno.id,
                    EstadoTurno.CANCELADO
                );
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
        const diaSemana = fechaTurno.getDay();
        const horaTurno = fechaTurno.getHours() * 60 + fechaTurno.getMinutes();

        const tieneDisponibilidad = medico.disponibilidades.some(d => {
            const horaDesde = parseInt(d.horaDesde.split(':')[0]) * 60 + parseInt(d.horaDesde.split(':')[1]);
            const horaHasta = parseInt(d.horaHasta.split(':')[0]) * 60 + parseInt(d.horaHasta.split(':')[1]);
            return d.diaSemana === diaSemana &&
                horaTurno >= horaDesde &&
                horaTurno <= horaHasta;
        });

        if (!tieneDisponibilidad) {
            throw new ErrorTurnoSinDisponibilidad(fechaHora);
        }
    }

    obtenerTurnosPorPacienteYEstado(pacienteId, estado) {
    return this.turnoRepository.buscarPorPaciente(pacienteId)
        .then(turnos => {
            const ahora = new Date();
            
            switch (estado) {

                case "futuros":
                    return turnos.filter(t =>
                        new Date(t.fechaHora) > ahora &&
                        t.estado !== "CANCELADO"
                    );

                case "cancelados":
                    return turnos.filter(t =>
                        t.estado === "CANCELADO"
                    );

                case "realizados":
                    return turnos.filter(t =>
                        t.estado === "REALIZADO"
                    );

                case "en_curso":
                    return turnos.filter(t =>
                        t.estado === "EN_CURSO"
                    );

                default:
                    return turnos;
            }
        });
}

validarCambioEstado(turno, nuevoEstado) {

    if (turno.estado === EstadoTurno.CANCELADO) {
        throw new ErrorTurnoYaCancelado();
    }

    if (turno.estado === EstadoTurno.REALIZADO) {
        throw new ErrorTurnoYaRealizado();
    }

    const transicionesValidas = {
        [EstadoTurno.CONFIRMADO]: [
            EstadoTurno.CANCELADO,
            EstadoTurno.EN_CURSO,
            EstadoTurno.REALIZADO
        ],

        [EstadoTurno.EN_CURSO]: [
            EstadoTurno.REALIZADO,
            EstadoTurno.CANCELADO
        ],

        [EstadoTurno.RESERVADO]: [
            EstadoTurno.CANCELADO,
            EstadoTurno.CONFIRMADO
        ]
    };

    const estadosPermitidos =
        transicionesValidas[turno.estado] ?? [];

    if (!estadosPermitidos.includes(nuevoEstado)) {
        throw new ErrorTurnoEstadoInvalido(
            turno.estado,
            nuevoEstado
        );
    }
}

realizarTurnoPorId(id) {

    return this.turnoRepository.buscarPorId(id)
        .then(turno => {

            this.validarExistencia(id, turno);

            this.validarCambioEstado(
                turno,
                EstadoTurno.REALIZADO
            );

            const ahora = new Date();
            const fechaTurno = new Date(turno.fechaHora);

            if (fechaTurno > ahora) {
                throw new ErrorTurnoFueraDeHorario();
            }

            const diferenciaHoras =
                (ahora - fechaTurno) / (1000 * 60 * 60);

            // No permitir realizar después de 48 hs
            if (diferenciaHoras > 48) {
                throw new ErrorTurnoFueraDeHorario();
            }

            return this.turnoRepository
                .actualizarEstadoPorId(
                    turno.id,
                    EstadoTurno.REALIZADO
                );
        });
}

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoService;