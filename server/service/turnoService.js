import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoService from './medicoService.js';
import SedeService from './sedeService.js';
import PacienteService from './pacienteService.js';
import PracticaService from './practicaService.js';
import EspecialidadService from './especialidadService.js';
import NotificacionesManager from '../domain/factories/NotificacionesManager.js';
import CambioEstadoTurnoRepository from '../repositories/cambioEstadoTurnoRepository.js';
import Agenda from '../domain/models/Agenda.js';
import { EstadoTurno, NivelCobertura, DiaSemana } from '../domain/enums/Enums.js';
import { fechaHoraSchema } from '../validators/turnoValidator.js';
import { ErrorFechaHoraInvalida } from '../errors/turnoErrors.js';

import {
    ErrorTurnoCamposFaltantes,
    ErrorTurnoYaExiste,
    ErrorTurnoNoEncontrado,
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoSinDisponibilidad,
    ErrorTurnoFueraDeHorario,
    ErrorTurnoBusquedaPacienteRequerido,
    ErrorTurnoBusquedaRangoFechasInvalido,
    ErrorTurnoBusquedaOrdenInvalido,
    ErrorTurnoBusquedaPaginacionInvalida,
    ErrorReservaServicioRequerido,
    ErrorReservaServiciosAmbiguos,
    ErrorReservaSlotNoDisponible,
    ErrorTurnoAutorRequerido,
    ErrorTurnoAutorNoAutorizado,
    ErrorTurnoActorNoEsMedico,
    ErrorTurnoEstadoNoMutableDirectamente,
    ErrorTurnoFiltroEstadoInvalido,
    ErrorTurnoEstadoInvalido,
    ErrorSinPermiso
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
        especialidadService = EspecialidadService.instance(),
        notificacionesManager = NotificacionesManager.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.cambioEstadoTurnoRepository = cambioEstadoTurnoRepository;
        this.medicoService = medicoService;
        this.sedeService = sedeService;
        this.pacienteService = pacienteService;
        this.practicaService = practicaService;
        this.especialidadService = especialidadService;
        this.notificacionesManager = notificacionesManager;
    }

    validarPertenencia(turno, usuarioSolicitante) {
    if (!usuarioSolicitante || usuarioSolicitante.rol === 'admin') return;
    
const esPaciente =
    String(turno.paciente?.usuario?._id ?? turno.paciente?.usuario?.id ?? turno.paciente?.usuario ?? turno.paciente)
    === String(usuarioSolicitante.id);

const esMedico =
    String(turno.medico?.usuario?._id ?? turno.medico?.usuario?.id ?? turno.medico?.usuario ?? turno.medico)
    === String(usuarioSolicitante.id);

    if (!esMedico && !esPaciente) {
        throw new ErrorSinPermiso();
    }
    }   

    obtenerTurnos(usuarioSolicitante) {
        return this.turnoRepository.obtenerTodos()
        .then(turnos => {
            // admin ve todos, médico y paciente solo los suyos
            if (!usuarioSolicitante || usuarioSolicitante.rol === 'admin') return turnos;

            return turnos.filter(turno => {
                const esMedico = String(turno.medico?.usuario ?? turno.medico) === String(usuarioSolicitante.id);
                const esPaciente = String(turno.paciente?.usuario ?? turno.paciente) === String(usuarioSolicitante.id);
                return esMedico || esPaciente;
            });
        });
}

    obtenerTurnoPorId(id, usuarioSolicitante) {
    return this.turnoRepository.buscarPorId(id)
        .then(turno => {
            this.validarExistencia(id, turno);
            this.validarPertenencia(turno, usuarioSolicitante);
            return turno;
        });
    }

    crearTurno(body, user) {
                        console.log("user:", user);
        if (!body || !body.pacienteId || !body.medicoId || !body.fechaHora || !body.sedeId) {
            return Promise.reject(new ErrorTurnoCamposFaltantes({
                paciente: body?.pacienteId,
                medico: body?.medicoId,
                fechaHora: body?.fechaHora,
                sede: body?.sedeId
            }));
        }

        this.validarFechaHora(body.fechaHora);

        const { pacienteId, medicoId, fechaHora, sedeId, especialidadId, practicaId } = body;

        if (!especialidadId && !practicaId) {
            return Promise.reject(new ErrorReservaServicioRequerido());
        }
        if (especialidadId && practicaId) {
            return Promise.reject(new ErrorReservaServiciosAmbiguos());
        }

        return Promise.all([
            this.medicoService.obtenerMedicoPorId(medicoId),
            this.sedeService.obtenerSedePorId(sedeId),
            this.pacienteService.obtenerPacientePorId(pacienteId, user),
            especialidadId ? this.especialidadService.obtenerEspecialidadPorId(especialidadId) : Promise.resolve(null),
            practicaId ? this.practicaService.obtenerPracticaPorId(practicaId) : Promise.resolve(null)
        ]).then(([medico, sede, paciente, especialidad, practica]) => {
            return this.turnoRepository.obtenerTodos().then(turnos => {
                const turnosActivos = turnos.filter(t => t.estado !== EstadoTurno.CANCELADO);
                const slotPedido = new Date(fechaHora);

                const slots = Agenda.refrescarTurnosSegunDisponibilidadDel(medico, {
                    fechaDesde: slotPedido,
                    fechaHasta: slotPedido,
                    especialidadId,
                    practicaId,
                    sedeId,
                    turnosOcupados: turnosActivos
                });

                const slot = slots.find(s => s.fechaHora.getTime() === slotPedido.getTime());
                if (!slot) {
                    throw new ErrorReservaSlotNoDisponible(fechaHora);
                }

                const plan = paciente?.plan ?? null;
                const { nivel, porcentajeCobertura } = this._obtenerCoberturaParaSlot(slot, plan);
                const costoFinal = this._calcularCostoFinal(slot.costoBase, nivel, porcentajeCobertura);

                return this.turnoRepository.crear({
                    medico,
                    paciente,
                    fechaHora: slot.fechaHora,
                    practica,
                    especialidad,
                    sede,
                    costo: costoFinal,
                    estado: EstadoTurno.RESERVADO
                });
            });
        }).then(turnoCreado => {
            this.notificacionesManager.notificarReservaTurno(turnoCreado);
            return turnoCreado;
        });
    }

    validarFechaHora(fechaHora) {
        const resultado = fechaHoraSchema.safeParse(fechaHora);
        if (!resultado.success) {
            throw new ErrorFechaHoraInvalida(resultado.error.issues);
        }
    }

    actualizarTurnoPorId(id, datos, usuarioSolicitante) {

        if (datos.estado !== undefined) {
            return Promise.reject(new ErrorTurnoEstadoNoMutableDirectamente());
        }

        if (datos.fechaHora !== undefined) {
            this.validarFechaHora(datos.fechaHora);
        }

        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);

                const medicoId = datos.medico ?? (turno.medico?.id ?? turno.medico);
                const fechaHora = datos.fechaHora ?? turno.fechaHora;
                const estadoActual = turno.estado;

                return Promise.all([
                    datos.medico !== undefined
                        ? this.medicoService.obtenerMedicoPorId(datos.medico)
                        : Promise.resolve(undefined),
                    datos.sede !== undefined
                        ? this.sedeService.obtenerSedePorId(datos.sede)
                        : Promise.resolve(undefined),
                    datos.paciente !== undefined
                        ? this.pacienteService.obtenerPacientePorId(datos.paciente, usuarioSolicitante)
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
                        // Si cambió la fecha de un turno confirmado, actualizar el recordatorio asociado
                        if (datos.fechaHora !== undefined && estadoActual === EstadoTurno.CONFIRMADO) {
                            this.notificacionesManager.actualizarRecordatorioTurno(turnoActualizado);
                        }
                        return turnoActualizado;
                    });
            });
    }

    aceptarTurnoPorId(id, { usuarioId } = {}, usuarioSolicitante) {
        if (!usuarioId) {
            return Promise.reject(new ErrorTurnoAutorRequerido());
        }

        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);
                this.validarPertenencia(turno, usuarioSolicitante);

                const autor = this._resolverAutor(turno, usuarioId);
                if (!autor.esMedico) {
                    throw new ErrorTurnoActorNoEsMedico();
                }

                return this.registrarCambioEstado(
                    turno,
                    EstadoTurno.CONFIRMADO,
                    autor.usuario,
                    'Turno aceptado'
                ).then(turnoAceptado => {
                    this.notificacionesManager.notificarAceptacionTurno(turnoAceptado);
                    return turnoAceptado;
                });
            });
    }

    eliminarTurnoPorId(id, usuarioSolicitante) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);
            this.validarPertenencia(turno, usuarioSolicitante);
            return this.turnoRepository.eliminarPorId(turno.id);
        });
    }

    cancelarTurnoPorId(id, { usuarioId, motivo = 'Cancelación de turno' } = {}, usuarioSolicitante) {
        if (!usuarioId) {
            return Promise.reject(new ErrorTurnoAutorRequerido());
        }

        return this.turnoRepository.buscarPorId(id)
            .then((turno) => {
                this.validarExistencia(id, turno);
                this.validarPertenencia(turno, usuarioSolicitante);

                const { usuario } = this._resolverAutor(turno, usuarioId);

                const fechaAhora = new Date();
                const fechaTurno = new Date(turno.fechaHora);

                const diferenciaHoraria =
                    (fechaTurno - fechaAhora) / (1000 * 60 * 60);

                if (diferenciaHoraria < 1) {
                    throw new ErrorTurnoCancelacionInvalida();
                }

                return this.registrarCambioEstado(
                    turno,
                    EstadoTurno.CANCELADO,
                    usuario,
                    motivo
                ).then(turnoCancelado => {
                    // Notificar al otro lado: la factory deduce destinatario/remitente
                    // comparando usuarioId contra paciente.usuario.id y medico.usuario.id
                    // (mismo patrón que _resolverAutor).
                    this.notificacionesManager.notificarCancelacionTurno(turnoCancelado, usuarioId);
                    return turnoCancelado;
                });
            });
    }

    _resolverAutor(turno, usuarioId) {
        const idPacienteUsuario = turno.paciente?.usuario?._id ?? turno.paciente?.usuario?.id;
        const idMedicoUsuario = turno.medico?.usuario?._id ?? turno.medico?.usuario?.id;
        const idStr = String(usuarioId);

        if (idPacienteUsuario !== undefined && idPacienteUsuario !== null && String(idPacienteUsuario) === idStr) {
            return { usuario: turno.paciente.usuario, esMedico: false, esPaciente: true };
        }
        if (idMedicoUsuario !== undefined && idMedicoUsuario !== null && String(idMedicoUsuario) === idStr) {
            return { usuario: turno.medico.usuario, esMedico: true, esPaciente: false };
        }
        throw new ErrorTurnoAutorNoAutorizado();
    }

    reprogramarTurnoPorId(id, { nuevaFechaHora, motivo, usuarioId } = {}, usuarioSolicitante) {
        if (!nuevaFechaHora || !motivo) {
            return Promise.reject(new ErrorTurnoCamposFaltantes({ nuevaFechaHora, motivo }));
        }
        if (!usuarioId) {
            return Promise.reject(new ErrorTurnoAutorRequerido());
        }

        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);
                this.validarPertenencia(turno, usuarioSolicitante);

                const { usuario, esMedico } = this._resolverAutor(turno, usuarioId);

                const ahora = new Date();
                const diferenciaHoraria = (new Date(turno.fechaHora) - ahora) / (1000 * 60 * 60);
                if (diferenciaHoraria < 1) {
                    throw new ErrorTurnoCancelacionInvalida();
                }

                const slotPedido = new Date(nuevaFechaHora);

                const fechaHoraAnterior = turno.fechaHora;

                return this.turnoRepository.obtenerTodos().then(turnos => {
                    const turnosActivos = turnos.filter(t =>
                        t.estado !== EstadoTurno.CANCELADO &&
                        String(t.id) !== String(turno.id)
                    );

                    const slots = Agenda.refrescarTurnosSegunDisponibilidadDel(turno.medico, {
                        fechaDesde: slotPedido,
                        fechaHasta: slotPedido,
                        especialidadId: turno.especialidad?.id,
                        practicaId: turno.practica?.id,
                        sedeId: turno.sede?.id,
                        turnosOcupados: turnosActivos
                    });

                    const slot = slots.find(s => s.fechaHora.getTime() === slotPedido.getTime());
                    if (!slot) {
                        throw new ErrorReservaSlotNoDisponible(nuevaFechaHora);
                    }

                    return this.turnoRepository.actualizarPorId(id, { fechaHora: slot.fechaHora })
                        .then(turnoActualizado => {
                            const cambio = {
                                fechaHoraIngreso: new Date(),
                                estado: turnoActualizado.estado,
                                motivo: `Reprogramado: ${motivo}`,
                                usuario: usuario?._id ?? usuario?.id ?? null,
                            };
                            return this.cambioEstadoTurnoRepository.crear(cambio).then(() => {
                                // Notificar al otro lado (paciente o médico) la reprogramación
                                this.notificacionesManager.notificarReprogramacionTurno(
                                    turnoActualizado,
                                    usuarioId,
                                    fechaHoraAnterior
                                );
                                // Si el turno tenía recordatorios activos, los actualizamos a la nueva fecha
                                this.notificacionesManager.actualizarRecordatorioTurno(turnoActualizado);
                                return turnoActualizado;
                            });
                        });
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
        const diaSemana = fechaTurno.getUTCDay();
        const horaTurno = fechaTurno.getUTCHours() * 60 + fechaTurno.getUTCMinutes();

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
        if (estado === undefined || estado === null || estado === '') {
            return turnos;
        }

        const ahora = new Date();

        const filtros = {
            futuros: t =>
                new Date(t.fechaHora) > ahora &&
                t.estado !== EstadoTurno.CANCELADO,

            [EstadoTurno.RESERVADO]: t => t.estado === EstadoTurno.RESERVADO,
            [EstadoTurno.CONFIRMADO]: t => t.estado === EstadoTurno.CONFIRMADO,
            [EstadoTurno.CANCELADO]: t => t.estado === EstadoTurno.CANCELADO,
            [EstadoTurno.REALIZADO]: t => t.estado === EstadoTurno.REALIZADO,
            [EstadoTurno.DISPONIBLE]: t => t.estado === EstadoTurno.DISPONIBLE,
        };

        const predicado = filtros[estado];
        if (!predicado) {
            throw new ErrorTurnoFiltroEstadoInvalido(estado, Object.keys(filtros));
        }
        return turnos.filter(predicado);
    }

    obtenerTurnosPorUsuarioYEstado(tipo, usuarioId, estado) {
        return this.turnoRepository
            .buscarPorUsuario(tipo, usuarioId)
            .then(turnos => this.filtrarTurnosPorEstado(turnos, estado));
    }

    realizarTurnoPorId(id, { usuarioId } = {}, usuarioSolicitante) {
        if (!usuarioId) {
            return Promise.reject(new ErrorTurnoAutorRequerido());
        }

        return this.turnoRepository.buscarPorId(id)
            .then(turno => {
                this.validarExistencia(id, turno);
                this.validarPertenencia(turno, usuarioSolicitante);

                const autor = this._resolverAutor(turno, usuarioId);
                if (!autor.esMedico) {
                    throw new ErrorTurnoActorNoEsMedico();
                }

                const ahora = new Date();
                const fechaTurno = new Date(turno.fechaHora);
                const diferenciaHoras = (ahora - fechaTurno) / (1000 * 60 * 60);

                if (fechaTurno > ahora || diferenciaHoras > 48) {
                    throw new ErrorTurnoFueraDeHorario();
                }

                return this.registrarCambioEstado(
                    turno,
                    EstadoTurno.REALIZADO,
                    autor.usuario,
                    'Turno realizado'
                ).then(turnoRealizado => {
                    this.notificacionesManager.notificarRealizacionTurno(turnoRealizado);
                    return turnoRealizado;
                });
            });
    }

    registrarCambioEstado(turno, nuevoEstado, usuario = null, motivo = '') {
        if (!this._puedeCambiarA(turno.estado, nuevoEstado)) {
            throw new ErrorTurnoEstadoInvalido(turno.estado, nuevoEstado);
        }

        const cambioEstado = {
            fechaHoraIngreso: new Date(),
            estado: nuevoEstado,
            motivo: motivo ?? '',
            usuario: usuario?._id ?? usuario ?? null,
        };

        const nuevoHistorial = [...(turno.historialEstados ?? []), cambioEstado];

        return Promise.all([
            this.turnoRepository.actualizarPorId(
                turno._id ?? turno.id,
                { estado: nuevoEstado, historialEstados: nuevoHistorial }
            ),
            this.cambioEstadoTurnoRepository.crear(cambioEstado)
        ]).then(([turnoActualizado]) => turnoActualizado ?? turno);
    }

    _puedeCambiarA(estadoActual, nuevoEstado) {
        const transicionesValidas = {
            [EstadoTurno.CONFIRMADO]: [EstadoTurno.CANCELADO, EstadoTurno.REALIZADO],
            [EstadoTurno.RESERVADO]: [EstadoTurno.CANCELADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
        };
        return (transicionesValidas[estadoActual] ?? []).includes(nuevoEstado);
    }

    buscarTurnosDisponibles({
        pacienteId,
        medicoId,
        especialidadId,
        practicaId,
        sedeId,
        fechaDesde,
        fechaHasta,
        ordenarPor = 'fecha',
        direccion = 'asc',
        page = 1,
        pageSize = 20
    } = {}, usuarioSolicitante) {
        if (!pacienteId) {
            return Promise.reject(new ErrorTurnoBusquedaPacienteRequerido());
        }

        const ordenarPorValido = ['fecha', 'costo'].includes(ordenarPor);
        const direccionValida = ['asc', 'desc'].includes(direccion);
        if (!ordenarPorValido || !direccionValida) {
            return Promise.reject(new ErrorTurnoBusquedaOrdenInvalido(ordenarPor, direccion));
        }

        const pageParsed = this._parsearEnteroPositivo(page);
        const pageSizeParsed = this._parsearEnteroPositivo(pageSize);
        if (pageParsed === null || pageSizeParsed === null || pageSizeParsed > 100) {
            return Promise.reject(new ErrorTurnoBusquedaPaginacionInvalida(page, pageSize));
        }

        const desdeParsed = this._parsearFecha(fechaDesde);
        const hastaParsed = this._parsearFecha(fechaHasta);
        if ((fechaDesde && (!desdeParsed || isNaN(desdeParsed.getTime()))) ||
            (fechaHasta && (!hastaParsed || isNaN(hastaParsed.getTime()))) ||
            (desdeParsed && hastaParsed && desdeParsed > hastaParsed)) {
            return Promise.reject(new ErrorTurnoBusquedaRangoFechasInvalido(fechaDesde, fechaHasta));
        }

        return this.pacienteService.obtenerPacientePorId(pacienteId, usuarioSolicitante)
            .then(paciente => {
                const plan = paciente?.plan ?? null;

                return this._obtenerMedicosCandidatos({ medicoId, especialidadId, practicaId, sedeId })
                    .then(medicos => this.turnoRepository.obtenerTodos()
                        .then(turnos => ({ medicos, turnos })))
                    .then(({ medicos, turnos }) => {
                        const turnosActivos = turnos.filter(t => t.estado !== EstadoTurno.CANCELADO);

                        const slots = medicos.flatMap(medico => {
                            const turnosDelMedico = turnosActivos.filter(t => {
                                const tMedicoId = t.medico?.id ?? t.medico;
                                return String(tMedicoId) === String(medico.id);
                            });

                            return Agenda.refrescarTurnosSegunDisponibilidadDel(medico, {
                                fechaDesde: desdeParsed,
                                fechaHasta: hastaParsed,
                                especialidadId,
                                practicaId,
                                sedeId,
                                turnosOcupados: turnosDelMedico
                            });
                        });

                        const enriquecidos = slots.map(slot => this._enriquecerSlotConCobertura(slot, plan));
                        enriquecidos.sort(this._comparadorResultados(ordenarPor, direccion));

                        const totalResultados = enriquecidos.length;
                        const totalPaginas = totalResultados === 0 ? 0 : Math.ceil(totalResultados / pageSizeParsed);
                        const desdeIdx = (pageParsed - 1) * pageSizeParsed;
                        const resultados = enriquecidos.slice(desdeIdx, desdeIdx + pageSizeParsed);

                        return {
                            resultados,
                            paginacion: {
                                page: pageParsed,
                                pageSize: pageSizeParsed,
                                totalResultados,
                                totalPaginas
                            }
                        };
                    });
            });
    }

    _parsearEnteroPositivo(valor) {
        if (typeof valor === 'number') {
            return Number.isInteger(valor) && valor >= 1 ? valor : null;
        }
        if (typeof valor === 'string' && /^\d+$/.test(valor.trim())) {
            const n = Number(valor.trim());
            return n >= 1 ? n : null;
        }
        return null;
    }

    _obtenerMedicosCandidatos({ medicoId, especialidadId, practicaId, sedeId }) {
        const fuente = medicoId
            ? this.medicoService.obtenerMedicoPorId(medicoId).then(m => [m])
            : this.medicoService.obtenerMedicos();

        return fuente.then(medicos => medicos.filter(m => {
            if (especialidadId && !(m.especialidades ?? []).some(e => String(e.id) === String(especialidadId))) return false;
            if (practicaId && !(m.practicas ?? []).some(p => String(p.id) === String(practicaId))) return false;
            if (sedeId && !(m.sedes ?? []).some(s => String(s.id) === String(sedeId))) return false;
            return true;
        }));
    }

    recalcularCostosPorPaciente(paciente) {
        const pacienteId = paciente?.id ?? paciente?._id ?? paciente;
        const plan = paciente?.plan ?? null;
        return this.turnoRepository
            .buscarPorPaciente(pacienteId, { estados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] })
            .then(turnos => Promise.all(turnos.map(turno => {
                const costoBase = turno.especialidad
                    ? turno.especialidad.costoConsulta
                    : (turno.practica?.costo ?? 0);
                const slotLike = { especialidad: turno.especialidad, practica: turno.practica, costoBase };
                const { nivel, porcentajeCobertura } = this._obtenerCoberturaParaSlot(slotLike, plan);
                const costoFinal = this._calcularCostoFinal(costoBase, nivel, porcentajeCobertura);
                if (costoFinal === turno.costo) return Promise.resolve(turno);
                return this.turnoRepository.actualizarPorId(turno.id ?? turno._id, { costo: costoFinal });
            })));
    }

    _enriquecerSlotConCobertura(slot, plan) {
        const { nivel, porcentajeCobertura } = this._obtenerCoberturaParaSlot(slot, plan);
        const costoFinal = this._calcularCostoFinal(slot.costoBase, nivel, porcentajeCobertura);

        const resultado = {
            medicoId: slot.medico?.id ?? slot.medico?._id ?? null,
            medicoNombre: slot.medico?.nombre ?? null,
            sede: slot.sede ? { id: slot.sede.id ?? slot.sede._id, nombre: slot.sede.nombre } : null,
            fechaHora: slot.fechaHora,
            duracionMins: slot.duracionMins,
            costoBase: slot.costoBase,
            nivelCobertura: nivel,
            porcentajeCobertura,
            costoFinal
        };

        if (slot.especialidad) {
            resultado.especialidad = {
                id: slot.especialidad.id ?? slot.especialidad._id,
                nombre: slot.especialidad.nombre
            };
        } else if (slot.practica) {
            resultado.practica = {
                id: slot.practica.id ?? slot.practica._id,
                nombre: slot.practica.nombre
            };
        }

        return resultado;
    }

    _obtenerCoberturaParaSlot(slot, plan) {
        if (!plan) {
            return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
        }
        if (slot.especialidad) {
            const cob = (plan.coberturasEspecialidad ?? []).find(
                c => String(c.especialidad?._id ?? c.especialidad?.id ?? c.especialidad) ===
                    String(slot.especialidad?._id ?? slot.especialidad?.id ?? slot.especialidad)
            );
            if (!cob) return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
            return { nivel: cob.nivel, porcentajeCobertura: cob.porcentajeCobertura ?? 0 };
        }
        if (slot.practica) {
            const cob = (plan.coberturasPractica ?? []).find(
                c => String(c.practica?._id ?? c.practica?.id ?? c.practica) ===
                    String(slot.practica?._id ?? slot.practica?.id ?? slot.practica)
            );
            if (!cob) return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
            return { nivel: cob.nivel, porcentajeCobertura: cob.porcentajeCobertura ?? 0 };
        }
        return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
    }

    _calcularCostoFinal(costoBase, nivel, porcentaje) {
        if (nivel === NivelCobertura.TOTAL) return 0;
        if (nivel === NivelCobertura.NO_CUBIERTA) return costoBase;
        const pct = typeof porcentaje === 'number' ? porcentaje : 0;
        return Math.round(costoBase * (1 - pct / 100) * 100) / 100;
    }

    _parsearFecha(valor) {
        if (!valor) return null;
        if (valor instanceof Date) return valor;
        if (typeof valor === 'string') {
            if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
                return new Date(`${valor}T00:00:00.000Z`);
            }
            return new Date(valor);
        }
        return new Date(valor);
    }

    _comparadorResultados(ordenarPor, direccion) {
        const factor = direccion === 'desc' ? -1 : 1;
        return (a, b) => {
            const va = ordenarPor === 'costo' ? a.costoFinal : new Date(a.fechaHora).getTime();
            const vb = ordenarPor === 'costo' ? b.costoFinal : new Date(b.fechaHora).getTime();
            if (va < vb) return -1 * factor;
            if (va > vb) return 1 * factor;
            return 0;
        };
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoService;
