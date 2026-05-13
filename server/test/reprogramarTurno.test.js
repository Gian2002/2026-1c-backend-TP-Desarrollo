import { jest } from '@jest/globals';
import TurnoService from '../service/turnoService.js';
import Turno from '../domain/models/Turno.js';
import Medico from '../domain/models/Medico.js';
import Paciente from '../domain/models/Paciente.js';
import Especialidad from '../domain/models/Especialidad.js';
import Sede from '../domain/models/Sede.js';
import Usuario from '../domain/models/Usuario.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { EstadoTurno, DiaSemana } from '../domain/enums/Enums.js';
import {
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoAutorNoAutorizado
} from '../errors/turnoErrors.js';

// Helper: arma un escenario coherente con la disponibilidad LUNES 09:00-13:00 cardio sedeCentro
// del Dr. House (igual al seed).
function escenario({
    ahora = new Date('2026-05-13T08:00:00Z'),     // miércoles
    fechaTurno = new Date('2026-05-18T10:00:00Z') // lunes próximo, 10:00 → dentro de 09-13
} = {}) {
    jest.useFakeTimers();
    jest.setSystemTime(ahora);

    const usuarioMedico = new Usuario('dhouse', '1234');
    const usuarioPaciente = new Usuario('lmessi', '1234');

    const cardio = new Especialidad('Cardiologia', 30, 25000);
    const sedeCentro = new Sede('Sede Centro', 'Av. Siempreviva 123');

    const medico = new Medico(
        usuarioMedico,
        '12345',
        'Dr. House',
        [cardio],
        [],
        [sedeCentro],
        [new DisponibilidadHoraria(DiaSemana.LUNES, '09:00', '13:00', sedeCentro, cardio, null)]
    );

    const paciente = new Paciente(
        usuarioPaciente,
        'Leo Messi',
        '35123456',
        new Date('1995-04-12'),
        null,
        null
    );

    const turno = new Turno(
        medico,
        paciente,
        fechaTurno,
        null,                       // practica
        EstadoTurno.CONFIRMADO,
        sedeCentro,
        25000,
        cardio                       // especialidad
    );

    const turnoRepo = {
        obtenerTodos: jest.fn().mockResolvedValue([turno]),
        buscarPorId: jest.fn().mockImplementation(async (id) =>
            String(id) === String(turno.id) ? turno : null),
        actualizarPorId: jest.fn().mockImplementation(async (id, datos) => {
            if (datos?.fechaHora && typeof turno.actualizar === 'function') {
                turno.actualizar(datos);
            }
            return turno;
        })
    };

    const cambiosRepo = { crear: jest.fn().mockResolvedValue(undefined) };

    const notificacionesManager = {
        actualizarRecordatorioTurno: jest.fn().mockResolvedValue(null),
        notificarReprogramacionTurno: jest.fn().mockResolvedValue(null)
    };

    const service = new TurnoService({
        turnoRepository: turnoRepo,
        cambioEstadoTurnoRepository: cambiosRepo,
        notificacionesManager
    });

    return {
        service,
        turno,
        medico,
        paciente,
        usuarioMedico,
        usuarioPaciente,
        turnoRepo,
        cambiosRepo,
        notificacionesManager
    };
}

afterEach(() => {
    jest.useRealTimers();
});

describe('Reprogramar turno (casos borde)', () => {

    // Caso 1: el médico reprograma → el paciente recibe notificación de reprogramación
    test('Médico reprograma: se notifica al paciente y se actualiza el recordatorio', async () => {
        const { service, turno, usuarioMedico, notificacionesManager, cambiosRepo } = escenario();
        const fechaAnterior = turno.fechaHora;

        // Nueva fecha: lunes siguiente 09:00 UTC, también dentro de LUNES 09-13
        const resultado = await service.reprogramarTurnoPorId(turno.id, {
            nuevaFechaHora: new Date('2026-05-25T09:00:00Z'),
            motivo: 'El médico solicitó el cambio',
            usuarioId: usuarioMedico.id
        });

        expect(resultado).toBeDefined();
        // Notificación específica al "otro lado" (paciente) con la fecha anterior
        expect(notificacionesManager.notificarReprogramacionTurno).toHaveBeenCalledTimes(1);
        expect(notificacionesManager.notificarReprogramacionTurno).toHaveBeenCalledWith(
            turno,
            usuarioMedico.id,
            fechaAnterior
        );
        // Recordatorio del día previo regenerado
        expect(notificacionesManager.actualizarRecordatorioTurno).toHaveBeenCalledTimes(1);
        expect(notificacionesManager.actualizarRecordatorioTurno).toHaveBeenCalledWith(turno);
        expect(cambiosRepo.crear).toHaveBeenCalledWith(expect.objectContaining({
            motivo: expect.stringContaining('Reprogramado:'),
            usuario: usuarioMedico.id
        }));
    });

    // Caso 2: el paciente reprograma → el médico recibe notificación de reprogramación
    test('Paciente reprograma: se notifica al médico y se actualiza el recordatorio', async () => {
        const { service, turno, usuarioPaciente, notificacionesManager, cambiosRepo } = escenario();
        const fechaAnterior = turno.fechaHora;

        const resultado = await service.reprogramarTurnoPorId(turno.id, {
            nuevaFechaHora: new Date('2026-05-25T11:00:00Z'),
            motivo: 'No puedo asistir ese día',
            usuarioId: usuarioPaciente.id
        });

        expect(resultado).toBeDefined();
        expect(notificacionesManager.notificarReprogramacionTurno).toHaveBeenCalledTimes(1);
        expect(notificacionesManager.notificarReprogramacionTurno).toHaveBeenCalledWith(
            turno,
            usuarioPaciente.id,
            fechaAnterior
        );
        expect(notificacionesManager.actualizarRecordatorioTurno).toHaveBeenCalledTimes(1);
        expect(notificacionesManager.actualizarRecordatorioTurno).toHaveBeenCalledWith(turno);
        expect(cambiosRepo.crear).toHaveBeenCalledWith(expect.objectContaining({
            motivo: expect.stringContaining('Reprogramado:'),
            usuario: usuarioPaciente.id
        }));
    });

    // Caso 3: faltan <= 1 hora para el turno → no se permite reprogramar
    test('No se puede reprogramar si falta <= 1 hora', async () => {
        const ahora = new Date('2026-05-18T09:35:00Z');     // lunes 09:35
        const fechaTurno = new Date('2026-05-18T10:00:00Z'); // mismo lunes 10:00 (25 min después)
        const { service, turno, usuarioPaciente, notificacionesManager } = escenario({ ahora, fechaTurno });

        await expect(
            service.reprogramarTurnoPorId(turno.id, {
                nuevaFechaHora: new Date('2026-05-25T09:00:00Z'),
                motivo: 'tarde',
                usuarioId: usuarioPaciente.id
            })
        ).rejects.toThrow(ErrorTurnoCancelacionInvalida);

        expect(notificacionesManager.actualizarRecordatorioTurno).not.toHaveBeenCalled();
    });

    // Caso 4: reprogramación correcta → actualiza la fechaHora, persiste el cambio
    // de estado y dispara la actualización del recordatorio
    test('Reprogramación correcta: actualiza fechaHora, persiste cambio y notifica recordatorio', async () => {
        const { service, turno, usuarioPaciente, turnoRepo, cambiosRepo, notificacionesManager } = escenario();
        const nuevaFechaHora = new Date('2026-05-25T09:00:00Z');

        const resultado = await service.reprogramarTurnoPorId(turno.id, {
            nuevaFechaHora,
            motivo: 'Cambio acordado con el médico',
            usuarioId: usuarioPaciente.id
        });

        // 1) Se llamó al repo para actualizar la fechaHora
        expect(turnoRepo.actualizarPorId).toHaveBeenCalledWith(
            turno.id,
            expect.objectContaining({ fechaHora: nuevaFechaHora })
        );

        // 2) Se registró el cambio de estado con motivo "Reprogramado: ..."
        expect(cambiosRepo.crear).toHaveBeenCalledWith(expect.objectContaining({
            estado: turno.estado,
            motivo: 'Reprogramado: Cambio acordado con el médico',
            usuario: usuarioPaciente.id
        }));

        // 3) Se disparó la actualización del recordatorio día previo
        expect(notificacionesManager.actualizarRecordatorioTurno).toHaveBeenCalledTimes(1);

        // 4) El service devuelve el turno actualizado
        expect(resultado).toBe(turno);
    });

    // Bonus: usuario que no es ni paciente ni médico del turno → rechaza
    test('Bonus: usuarioId no autorizado lanza ErrorTurnoAutorNoAutorizado', async () => {
        const { service, turno } = escenario();
        const intruso = new Usuario('intruso', '0000');

        await expect(
            service.reprogramarTurnoPorId(turno.id, {
                nuevaFechaHora: new Date('2026-05-25T09:00:00Z'),
                motivo: 'no autorizado',
                usuarioId: intruso.id
            })
        ).rejects.toThrow(ErrorTurnoAutorNoAutorizado);
    });
});
