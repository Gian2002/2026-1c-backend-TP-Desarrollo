import { jest } from '@jest/globals';
import TurnoService from '../service/turnoService.js';
import Turno from '../domain/models/Turno.js';
import Medico from '../domain/models/Medico.js';
import Paciente from '../domain/models/Paciente.js';
import Plan from '../domain/models/Plan.js';
import Especialidad from '../domain/models/Especialidad.js';
import Sede from '../domain/models/Sede.js';
import Usuario from '../domain/models/Usuario.js';
import CoberturaEspecialidad from '../domain/models/CoberturaEspecialidad.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { EstadoTurno, DiaSemana, NivelCobertura } from '../domain/enums/Enums.js';
import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import PacienteRepository from '../repositories/pacienteRepository.js';
import SedeRepository from '../repositories/sedeRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { createRepoMock } from './mocks.js';
import {
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoCamposFaltantes,
    ErrorTurnoBusquedaPacienteRequerido,
    ErrorTurnoBusquedaRangoFechasInvalido,
    ErrorTurnoBusquedaOrdenInvalido,
    ErrorTurnoBusquedaPaginacionInvalida,
    ErrorReservaServicioRequerido,
    ErrorReservaServiciosAmbiguos,
    ErrorReservaSlotNoDisponible,
    ErrorTurnoAutorRequerido,
    ErrorTurnoAutorNoAutorizado
} from '../errors/turnoErrors.js';

function mockTurnoRepo(turnos = []) {
    return {
        obtenerTodos: jest.fn().mockResolvedValue(turnos),
        buscarPorId: jest.fn().mockImplementation(async (id) =>
            turnos.find(t => String(t.id) === String(id)) ?? null),
        crear: jest.fn().mockImplementation(async (turno) => ({ id: 'nuevo-turno', ...turno })),
        actualizarPorId: jest.fn().mockImplementation(async (id, datos) => {
            const turno = turnos.find(t => String(t.id) === String(id));
            if (turno && typeof turno.actualizar === 'function') turno.actualizar(datos);
            return turno;
        }),
        buscarPorMedicoYFecha: jest.fn().mockResolvedValue(null),
    };
}

describe('Cancelación de turnos (unitario)', () => {

    function escenario({ fechaTurno = new Date('2026-05-10T15:00:00Z'), ahora = new Date('2026-05-10T13:00:00Z') } = {}) {
        jest.useFakeTimers();
        jest.setSystemTime(ahora);

        const usuarioPaciente = new Usuario('lmessi', '1234');
        const turno = new Turno(
            new Medico(null, '12345', 'Dr. House', null, null, null, null),
            new Paciente(usuarioPaciente, 'Leo Messi', '35123456', new Date('1995-04-12'), null, null),
            fechaTurno,
            null,
            EstadoTurno.RESERVADO,
            null,
            0
        );

        const repo = mockTurnoRepo([turno]);
        const cambiosRepo = { crear: jest.fn().mockResolvedValue(undefined) };
        const notificacionesManager = { notificarCancelacionTurno: jest.fn() };

        const service = new TurnoService({
            turnoRepository: repo,
            cambioEstadoTurnoRepository: cambiosRepo,
            notificacionesManager
        });

        return { service, turno, usuarioPaciente, repo, cambiosRepo };
    }

    afterEach(() => {
        jest.useRealTimers();
    });

    test('Debe cancelar turno si faltan más de 1 hora', async () => {
        const { service, turno, usuarioPaciente } = escenario();
        const resultado = await service.cancelarTurnoPorId(turno.id, {
            usuarioId: usuarioPaciente.id, motivo: 'No puedo asistir'
        });
        expect(resultado).toBeDefined();
    });

    test('NO debe cancelar turno si falta menos de 1 hora', async () => {
        const { service, turno, usuarioPaciente } = escenario({
            ahora: new Date('2026-05-10T15:00:00Z'),
            fechaTurno: new Date('2026-05-10T15:30:00Z')
        });
        await expect(service.cancelarTurnoPorId(turno.id, {
            usuarioId: usuarioPaciente.id, motivo: 'tarde'
        })).rejects.toThrow(ErrorTurnoCancelacionInvalida);
    });
});

describe('Reserva de turno (POST /turnos) (unitario)', () => {
    let turnoService;
    let turnoRepository;

    function construirMocks({ medico, paciente, practica, especialidad, sede, turnos = [] }) {
        turnoRepository = {
            obtenerTodos: jest.fn().mockResolvedValue(turnos),
            crear: jest.fn().mockImplementation(async (turno) => ({ id: 'nuevo-turno', ...turno }))
        };

        return new TurnoService({
            turnoRepository,
            medicoService: { obtenerMedicoPorId: jest.fn().mockResolvedValue(medico) },
            sedeService: { obtenerSedePorId: jest.fn().mockResolvedValue(sede) },
            pacienteService: { obtenerPacientePorId: jest.fn().mockResolvedValue(paciente) },
            practicaService: { obtenerPracticaPorId: jest.fn().mockResolvedValue(practica) },
            especialidadService: { obtenerEspecialidadPorId: jest.fn().mockResolvedValue(especialidad) },
            notificacionesManager: { notificarReservaTurno: jest.fn() }
        });
    }

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-05-11T08:00:00Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('Reserva un turno por especialidad con costo según cobertura', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede],
            [new DisponibilidadHoraria(DiaSemana.MARTES, '09:00', '10:00', sede, esp, null)]);
        const plan = new Plan('Plus', [new CoberturaEspecialidad(esp, NivelCobertura.PARCIAL, 60)], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, plan);

        turnoService = construirMocks({ medico, paciente, especialidad: esp, sede });

        const resultado = await turnoService.crearTurno({
            pacienteId: paciente.id,
            medicoId: medico.id,
            fechaHora: new Date('2026-05-12T09:00:00Z'),
            especialidadId: esp.id,
            sedeId: sede.id
        });

        expect(turnoRepository.crear).toHaveBeenCalledWith(expect.objectContaining({
            estado: EstadoTurno.RESERVADO,
            costo: 2000,
            especialidad: esp,
            practica: null
        }));
        expect(resultado.costo).toBe(2000);
    });

    test('Rechaza la reserva si el slot no está disponible', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, null);

        turnoService = construirMocks({ medico, paciente, especialidad: esp, sede });

        await expect(turnoService.crearTurno({
            pacienteId: paciente.id,
            medicoId: medico.id,
            fechaHora: new Date('2026-05-12T09:00:00Z'),
            especialidadId: esp.id,
            sedeId: sede.id
        })).rejects.toThrow(ErrorReservaSlotNoDisponible);

        expect(turnoRepository.crear).not.toHaveBeenCalled();
    });

    test('Rechaza si no se indica especialidadId ni practicaId', async () => {
        turnoService = construirMocks({ medico: null, paciente: null, sede: null });
        await expect(turnoService.crearTurno({
            pacienteId: '1',
            medicoId: '1',
            fechaHora: new Date('2026-05-12T09:00:00Z'),
            sedeId: '1'
        })).rejects.toThrow(ErrorReservaServicioRequerido);
    });

    test('Rechaza si especialidadId y practicaId vienen juntas', async () => {
        turnoService = construirMocks({ medico: null, paciente: null, sede: null });
        await expect(turnoService.crearTurno({
            pacienteId: '1',
            medicoId: '1',
            fechaHora: new Date('2026-05-12T09:00:00Z'),
            especialidadId: '1',
            practicaId: '1',
            sedeId: '1'
        })).rejects.toThrow(ErrorReservaServiciosAmbiguos);
    });

    test('Rechaza si faltan campos obligatorios', async () => {
        turnoService = construirMocks({ medico: null, paciente: null, sede: null });
        await expect(turnoService.crearTurno({
            pacienteId: '1',
            fechaHora: new Date('2026-05-12T09:00:00Z')
        })).rejects.toThrow(ErrorTurnoCamposFaltantes);
    });
});

describe('Búsqueda de turnos disponibles (unitario)', () => {
    let turnoService;

    function construirServicio({ medicos, turnos, paciente }) {
        return new TurnoService({
            turnoRepository: {
                obtenerTodos: jest.fn().mockResolvedValue(turnos ?? [])
            },
            medicoService: {
                obtenerMedicos: jest.fn().mockResolvedValue(medicos ?? []),
                obtenerMedicoPorId: jest.fn().mockImplementation(async (id) =>
                    (medicos ?? []).find(m => String(m.id) === String(id)) ?? null)
            },
            pacienteService: { obtenerPacientePorId: jest.fn().mockResolvedValue(paciente) },
            sedeService: {},
            practicaService: {},
            especialidadService: {},
            notificacionesManager: {}
        });
    }

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-05-11T08:00:00Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('pacienteId ausente lanza ErrorTurnoBusquedaPacienteRequerido', async () => {
        turnoService = construirServicio({ paciente: null });
        await expect(turnoService.buscarTurnosDisponibles({}))
            .rejects.toThrow(ErrorTurnoBusquedaPacienteRequerido);
    });

    test('ordenarPor inválido lanza error', async () => {
        turnoService = construirServicio({ paciente: null });
        await expect(turnoService.buscarTurnosDisponibles({ pacienteId: '1', ordenarPor: 'X' }))
            .rejects.toThrow(ErrorTurnoBusquedaOrdenInvalido);
    });

    test('fechaDesde > fechaHasta lanza error', async () => {
        turnoService = construirServicio({ paciente: null });
        await expect(turnoService.buscarTurnosDisponibles({
            pacienteId: '1',
            fechaDesde: '2026-06-10',
            fechaHasta: '2026-06-01'
        })).rejects.toThrow(ErrorTurnoBusquedaRangoFechasInvalido);
    });

    test('Paciente sin plan: NO_CUBIERTA y costoFinal === costoBase', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede],
            [new DisponibilidadHoraria(DiaSemana.MARTES, '09:00', '10:00', sede, esp, null)]);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, null);

        turnoService = construirServicio({ medicos: [medico], turnos: [], paciente });

        const { resultados } = await turnoService.buscarTurnosDisponibles({
            pacienteId: paciente.id,
            especialidadId: esp.id,
            fechaDesde: '2026-05-12',
            fechaHasta: '2026-05-12'
        });

        expect(resultados.length).toBeGreaterThan(0);
        resultados.forEach(r => {
            expect(r.nivelCobertura).toBe(NivelCobertura.NO_CUBIERTA);
            expect(r.costoFinal).toBe(5000);
        });
    });

    test('Plan con cobertura TOTAL: costoFinal === 0', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede],
            [new DisponibilidadHoraria(DiaSemana.MARTES, '09:00', '10:00', sede, esp, null)]);
        const plan = new Plan('Plus', [new CoberturaEspecialidad(esp, NivelCobertura.TOTAL)], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, plan);

        turnoService = construirServicio({ medicos: [medico], turnos: [], paciente });

        const { resultados } = await turnoService.buscarTurnosDisponibles({
            pacienteId: paciente.id,
            especialidadId: esp.id,
            fechaDesde: '2026-05-12',
            fechaHasta: '2026-05-12'
        });

        expect(resultados.length).toBeGreaterThan(0);
        resultados.forEach(r => {
            expect(r.nivelCobertura).toBe(NivelCobertura.TOTAL);
            expect(r.costoFinal).toBe(0);
        });
    });

    function escenarioConVariosSlots() {
        // Ventana 09:00–11:30 con turnos de 30 min => 5 slots
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede],
            [new DisponibilidadHoraria(DiaSemana.MARTES, '09:00', '11:30', sede, esp, null)]);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, null);
        const service = construirServicio({ medicos: [medico], turnos: [], paciente });
        return { service, paciente, esp };
    }

    test('Paginación por defecto: devuelve metadata con page=1 y pageSize=20', async () => {
        const { service, paciente, esp } = escenarioConVariosSlots();

        const { resultados, paginacion } = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id,
            especialidadId: esp.id,
            fechaDesde: '2026-05-12',
            fechaHasta: '2026-05-12'
        });

        expect(paginacion).toEqual({
            page: 1,
            pageSize: 20,
            totalResultados: resultados.length,
            totalPaginas: 1
        });
    });

    test('Paginación recorta resultados y reporta totales correctos', async () => {
        const { service, paciente, esp } = escenarioConVariosSlots();

        const pagina1 = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            page: 1, pageSize: 2
        });
        expect(pagina1.resultados).toHaveLength(2);
        expect(pagina1.paginacion).toEqual({
            page: 1, pageSize: 2, totalResultados: 5, totalPaginas: 3
        });

        const pagina2 = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            page: 2, pageSize: 2
        });
        expect(pagina2.resultados).toHaveLength(2);

        const pagina3 = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            page: 3, pageSize: 2
        });
        expect(pagina3.resultados).toHaveLength(1);

        // Las páginas no se solapan
        const fechasP1 = pagina1.resultados.map(r => r.fechaHora.getTime());
        const fechasP2 = pagina2.resultados.map(r => r.fechaHora.getTime());
        expect(fechasP1.some(f => fechasP2.includes(f))).toBe(false);
    });

    test('page fuera de rango devuelve resultados vacíos pero metadata válida', async () => {
        const { service, paciente, esp } = escenarioConVariosSlots();

        const { resultados, paginacion } = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            page: 99, pageSize: 10
        });

        expect(resultados).toEqual([]);
        expect(paginacion.totalResultados).toBe(5);
        expect(paginacion.totalPaginas).toBe(1);
    });

    test('Acepta page y pageSize como strings (query params)', async () => {
        const { service, paciente, esp } = escenarioConVariosSlots();

        const { resultados, paginacion } = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            page: '2', pageSize: '2'
        });
        expect(resultados).toHaveLength(2);
        expect(paginacion.page).toBe(2);
        expect(paginacion.pageSize).toBe(2);
    });

    test.each([
        ['page=0', { page: 0, pageSize: 10 }],
        ['page negativo', { page: -1, pageSize: 10 }],
        ['page no entero', { page: 'abc', pageSize: 10 }],
        ['pageSize=0', { page: 1, pageSize: 0 }],
        ['pageSize > 100', { page: 1, pageSize: 101 }],
        ['pageSize no numérico', { page: 1, pageSize: 'x' }],
    ])('Paginación inválida (%s) lanza ErrorTurnoBusquedaPaginacionInvalida', async (_, params) => {
        const { service, paciente, esp } = escenarioConVariosSlots();

        await expect(service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12',
            ...params
        })).rejects.toThrow(ErrorTurnoBusquedaPaginacionInvalida);
    });

    test('Sin resultados: totalPaginas === 0', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, null);
        const service = construirServicio({ medicos: [medico], turnos: [], paciente });

        const { resultados, paginacion } = await service.buscarTurnosDisponibles({
            pacienteId: paciente.id, especialidadId: esp.id,
            fechaDesde: '2026-05-12', fechaHasta: '2026-05-12'
        });

        expect(resultados).toEqual([]);
        expect(paginacion.totalResultados).toBe(0);
        expect(paginacion.totalPaginas).toBe(0);
    });
});

describe('TurnoService (integración con DB)', () => {

describe('TurnoService', () => {
    let turnoService;
    let turnoRepo;
    let cambiosRepo;
    let notificacionesManager;
    let medico;
    let paciente;
    let especialidad;
    let sede;

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-05-11T08:00:00Z'));

        especialidad = new Especialidad('Cardiologia', 30, 5000);
        sede = new Sede('Sede Centro', 'Av. Siempreviva 123');
        medico = new Medico(null, 'M1', 'Dr. House', [especialidad], [], [sede], [new DisponibilidadHoraria(DiaSemana.MARTES, '09:00', '10:00', sede, especialidad, null)]);
        paciente = new Paciente(new Usuario('lpaciente', 'pwd'), 'Leo', '35123456', new Date('1990-01-01'), null, null);

        const turnos = [];

        turnoRepo = createRepoMock({
            obtenerTodos: jest.fn().mockImplementation(async () => [...turnos]),
            buscarPorId: jest.fn().mockImplementation(async (id) => turnos.find(t => String(t._id ?? t.id) === String(id)) || null),
            crear: jest.fn().mockImplementation(async (t) => { const nuevo = { _id: 't-' + Math.random().toString(36).slice(2,7), ...t }; turnos.push(nuevo); return Object.assign({}, nuevo); }),
            actualizarPorId: jest.fn().mockImplementation(async (id, datos) => { const t = turnos.find(x => String(x._id ?? x.id) === String(id)); if (!t) return null; Object.assign(t, datos); return Object.assign({}, t); }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => { const idx = turnos.findIndex(x => String(x._id ?? x.id) === String(id)); if (idx === -1) return null; const [r] = turnos.splice(idx,1); return r; }),
            buscarPorMedicoYFecha: jest.fn().mockResolvedValue(null),
            buscarPorUsuario: jest.fn().mockImplementation(async (tipo, usuarioId) => turnos.filter(t => {
                if (tipo === 'paciente') return String(t.paciente?.id ?? t.paciente) === String(usuarioId);
                return String(t.medico?.id ?? t.medico) === String(usuarioId);
            }))
        });

        cambiosRepo = { crear: jest.fn().mockResolvedValue(undefined) };
        notificacionesManager = {
            notificarReservaTurno: jest.fn(),
            notificarCancelacionTurno: jest.fn(),
            notificarAceptacionTurno: jest.fn(),
            notificarReprogramacionTurno: jest.fn(),
            actualizarRecordatorioTurno: jest.fn(),
            notificarRealizacionTurno: jest.fn()
        };

        turnoService = new TurnoService({
            turnoRepository: turnoRepo,
            cambioEstadoTurnoRepository: cambiosRepo,
            medicoService: { obtenerMedicoPorId: jest.fn().mockResolvedValue(medico), obtenerMedicos: jest.fn().mockResolvedValue([medico]) },
            pacienteService: { obtenerPacientePorId: jest.fn().mockResolvedValue(paciente) },
            sedeService: { obtenerSedePorId: jest.fn().mockResolvedValue(sede) },
            especialidadService: { obtenerEspecialidadPorId: jest.fn().mockResolvedValue(especialidad) },
            practicaService: { obtenerPracticaPorId: jest.fn().mockResolvedValue(null) },
            notificacionesManager
        });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('obtiene todos los turnos', async () => {
        const res = await turnoService.obtenerTurnos();
        expect(Array.isArray(res)).toBe(true);
    });

    test('crea turno en slot disponible', async () => {
        const resultado = await turnoService.crearTurno({
            pacienteId: paciente.id,
            medicoId: medico.id,
            fechaHora: new Date('2026-05-12T09:00:00Z'),
            especialidadId: especialidad.id,
            sedeId: sede.id
        });
        expect(resultado).toBeDefined();
        expect(resultado.estado).toBe(EstadoTurno.RESERVADO);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(turnoService.crearTurno({})).rejects.toThrow(ErrorTurnoCamposFaltantes);
    });

    test('rechaza creación si no especifica especialidad ni práctica', async () => {
        await expect(turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: new Date(), sedeId: sede.id })).rejects.toThrow(ErrorReservaServicioRequerido);
    });

    test('rechaza creación en slot no disponible', async () => {
        // First create a turno at that slot
        const fecha = new Date('2026-05-12T09:00:00Z');
        await turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: fecha, especialidadId: especialidad.id, sedeId: sede.id });
        await expect(turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: fecha, especialidadId: especialidad.id, sedeId: sede.id })).rejects.toThrow(ErrorReservaSlotNoDisponible);
    });

    test('cancela turno con más de 1 hora de anticipación', async () => {
        // Use a fixed future slot that falls on the médico disponibilidad (martes 09:00)
        const fecha = new Date('2026-05-12T09:00:00Z');
        const creado = await turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: fecha, especialidadId: especialidad.id, sedeId: sede.id });
        const res = await turnoService.cancelarTurnoPorId(creado._id, { usuarioId: paciente.usuario.id, motivo: 'Test' });
        expect(res.estado).toBe(EstadoTurno.CANCELADO);
    });

    test('rechaza cancelación sin 1 hora de anticipación', async () => {
        // Simulate system time shortly before a medico slot so cancellation is <1h
        jest.setSystemTime(new Date('2026-05-12T08:30:00Z'));
        const fecha = new Date('2026-05-12T09:00:00Z');
        const creado = await turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: fecha, especialidadId: especialidad.id, sedeId: sede.id });
        await expect(turnoService.cancelarTurnoPorId(creado._id, { usuarioId: paciente.usuario.id, motivo: 'Test' })).rejects.toThrow(ErrorTurnoCancelacionInvalida);
        // restore suite default time
        jest.setSystemTime(new Date('2026-05-11T08:00:00Z'));
    });

    test('busca turnos disponibles con filtros', async () => {
        const fechaDesde = new Date(); fechaDesde.setUTCDate(fechaDesde.getUTCDate() + 2);
        const fechaHasta = new Date(fechaDesde); fechaHasta.setUTCDate(fechaHasta.getUTCDate() + 7);
        const { resultados } = await turnoService.buscarTurnosDisponibles({ pacienteId: paciente.id, medicoId: medico.id, especialidadId: especialidad.id, sedeId: sede.id, fechaDesde, fechaHasta });
        expect(Array.isArray(resultados)).toBe(true);
    });

    test('obtiene turnos por usuario y estado', async () => {
        const fecha = new Date('2026-05-12T09:00:00Z');
        const creado = await turnoService.crearTurno({ pacienteId: paciente.id, medicoId: medico.id, fechaHora: fecha, especialidadId: especialidad.id, sedeId: sede.id });
        const turnosFuturos = await turnoService.obtenerTurnosPorUsuarioYEstado('paciente', paciente.id, 'futuros');
        expect(Array.isArray(turnosFuturos)).toBe(true);
    });
    });
});

describe('Recálculo de costos por cambio de obra social/plan (unitario)', () => {

    function turnoPorEspecialidad(esp, estado, costo) {
        return new Turno(null, null, new Date('2026-05-12T09:00:00Z'), null, estado, null, costo, esp);
    }

    function mockRepo(turnos) {
        return {
            buscarPorPaciente: jest.fn().mockImplementation(async (id, { estados } = {}) =>
                turnos.filter(t => !estados || estados.includes(t.estado))),
            actualizarPorId: jest.fn().mockImplementation(async (id, datos) => {
                const t = turnos.find(x => String(x.id) === String(id));
                if (t) t.actualizar(datos);
                return t;
            }),
        };
    }

    test('Recalcula el costo de un turno RESERVADO con el nuevo plan', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const turno = turnoPorEspecialidad(esp, EstadoTurno.RESERVADO, 5000);
        const turnoRepository = mockRepo([turno]);
        const service = new TurnoService({ turnoRepository });

        const plan = new Plan('Plus', [new CoberturaEspecialidad(esp, NivelCobertura.PARCIAL, 60)], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, plan);

        await service.recalcularCostosPorPaciente(paciente);

        expect(turnoRepository.buscarPorPaciente).toHaveBeenCalledWith(
            paciente.id,
            { estados: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO] }
        );
        expect(turnoRepository.actualizarPorId).toHaveBeenCalledWith(turno.id, { costo: 2000 });
        expect(turno.costo).toBe(2000);
    });

    test('Plan con cobertura TOTAL deja el turno en costo 0', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const turno = turnoPorEspecialidad(esp, EstadoTurno.CONFIRMADO, 5000);
        const turnoRepository = mockRepo([turno]);
        const service = new TurnoService({ turnoRepository });

        const plan = new Plan('Full', [new CoberturaEspecialidad(esp, NivelCobertura.TOTAL)], []);
        const paciente = new Paciente(null, 'Ana', '222', new Date('1990-01-01'), null, plan);

        await service.recalcularCostosPorPaciente(paciente);

        expect(turnoRepository.actualizarPorId).toHaveBeenCalledWith(turno.id, { costo: 0 });
    });

    test('No persiste si el costo recalculado no cambia (sin plan => costo base)', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const turno = turnoPorEspecialidad(esp, EstadoTurno.RESERVADO, 5000);
        const turnoRepository = mockRepo([turno]);
        const service = new TurnoService({ turnoRepository });

        const paciente = new Paciente(null, 'Sin Plan', '333', new Date('1990-01-01'), null, null);

        await service.recalcularCostosPorPaciente(paciente);

        expect(turnoRepository.actualizarPorId).not.toHaveBeenCalled();
        expect(turno.costo).toBe(5000);
    });

    test('No toca turnos REALIZADO ni CANCELADO', async () => {
        const esp = new Especialidad('Clínica', 30, 5000);
        const realizado = turnoPorEspecialidad(esp, EstadoTurno.REALIZADO, 5000);
        const cancelado = turnoPorEspecialidad(esp, EstadoTurno.CANCELADO, 5000);
        const turnoRepository = mockRepo([realizado, cancelado]);
        const service = new TurnoService({ turnoRepository });

        const plan = new Plan('Full', [new CoberturaEspecialidad(esp, NivelCobertura.TOTAL)], []);
        const paciente = new Paciente(null, 'Pepe', '444', new Date('1990-01-01'), null, plan);

        await service.recalcularCostosPorPaciente(paciente);

        expect(turnoRepository.actualizarPorId).not.toHaveBeenCalled();
        expect(realizado.costo).toBe(5000);
        expect(cancelado.costo).toBe(5000);
    });
});
