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
import {
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoCamposFaltantes,
    ErrorTurnoBusquedaPacienteRequerido,
    ErrorTurnoBusquedaRangoFechasInvalido,
    ErrorTurnoBusquedaOrdenInvalido,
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

describe('Cancelación de turnos', () => {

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

describe('Reserva de turno (POST /turnos)', () => {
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
            fechaHora: new Date('2026-05-12T09:00:00')
        })).rejects.toThrow(ErrorTurnoCamposFaltantes);
    });
});

describe('Búsqueda de turnos disponibles', () => {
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
});

describe('Cancelación con autor identificado', () => {

    function armarTurnoEn() {
        const usuarioPaciente = new Usuario('paciente1', 'pw');
        const usuarioMedico = new Usuario('medico1', 'pw');
        const medico = new Medico(usuarioMedico, 'M1', 'Dr. A', [], [], [], []);
        const paciente = new Paciente(usuarioPaciente, 'P1', '111', new Date('1990-01-01'), null, null);
        return {
            turno: new Turno(medico, paciente, new Date('2026-05-10T15:00:00Z'), null, EstadoTurno.RESERVADO, null, 0),
            usuarioPaciente,
            usuarioMedico
        };
    }

    function armarServicio(turno) {
        const repo = {
            obtenerTodos: jest.fn().mockResolvedValue([turno]),
            buscarPorId: jest.fn().mockResolvedValue(turno),
            actualizarPorId: jest.fn().mockImplementation(async (_id, datos) => {
                if (typeof turno.actualizar === 'function') turno.actualizar(datos);
                return turno;
            }),
        };
        const cambiosRepo = { crear: jest.fn().mockResolvedValue(undefined) };
        const notificacionesManager = { notificarCancelacionTurno: jest.fn() };
        return {
            service: new TurnoService({
                turnoRepository: repo,
                cambioEstadoTurnoRepository: cambiosRepo,
                notificacionesManager
            }),
            cambiosRepo
        };
    }

    beforeEach(() => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2026-05-10T10:00:00Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('Cancelar con usuarioId del paciente registra el cambio con motivo', async () => {
        const { turno, usuarioPaciente } = armarTurnoEn();
        const { service, cambiosRepo } = armarServicio(turno);

        await service.cancelarTurnoPorId(turno.id, { usuarioId: usuarioPaciente.id, motivo: 'X' });

        expect(cambiosRepo.crear).toHaveBeenCalledWith(expect.objectContaining({
            estado: EstadoTurno.CANCELADO,
            motivo: 'X'
        }));
    });

    test('Sin usuarioId rechaza con ErrorTurnoAutorRequerido', async () => {
        await expect(new TurnoService({
            turnoRepository: mockTurnoRepo([]),
            cambioEstadoTurnoRepository: { crear: jest.fn() },
            notificacionesManager: { notificarCancelacionTurno: jest.fn() }
        }).cancelarTurnoPorId('1', { motivo: 'X' }))
            .rejects.toThrow(ErrorTurnoAutorRequerido);
    });

    test('usuarioId ajeno rechaza con ErrorTurnoAutorNoAutorizado', async () => {
        const { turno } = armarTurnoEn();
        const { service } = armarServicio(turno);

        await expect(service.cancelarTurnoPorId(turno.id, { usuarioId: '99999', motivo: 'X' }))
            .rejects.toThrow(ErrorTurnoAutorNoAutorizado);
    });
});
