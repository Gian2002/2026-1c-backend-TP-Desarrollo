import { jest } from '@jest/globals';
import TurnoService from '../service/turnoService.js';
import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import Turno from '../domain/models/Turno.js';
import Medico from '../domain/models/Medico.js';
import Paciente from '../domain/models/Paciente.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import { ErrorTurnoCancelacionInvalida } from '../errors/turnoErrors.js';

describe('Cancelación de turnos', () => {

    let turnoService;
    let repo;

    beforeEach(() => {
        //para controlar los setTimeOut del repo
        jest.useFakeTimers();

        repo = new TurnoRepository();

        turnoService = new TurnoService({
            turnoRepository: repo,
            medicoRepository: new MedicoRepository()
        });
    });

    //limpia
    afterEach(() => {
        jest.useRealTimers();
    });

    test('Debe cancelar turno si faltan más de 1 hora', async () => {
        //simula que son las 13:00
        const ahora = new Date("2026-05-10T13:00:00");
        jest.setSystemTime(ahora);

        // turno a las 15:00, faltan 2 horas
        //Directo al repo para: AISLAR Y NO ARRASTRAR ERRORES DE COSAS NO IMPLEMENTADAS AL 100%
        repo.turnos[0] = new Turno(
            new Medico(null, "12345", "Dr.House", null, null, null, null),
            new Paciente(null, "Leo Messi", "35123456", new Date("1995-04-12"), null, null, []),
            new Date("2026-05-10T15:00:00"),
            null,
            EstadoTurno.RESERVADO,
            null,
            0
        );

        ////Devuelve una Promise porque el flujo usa async (repo + service)
        const promise = turnoService.cancelarTurnoPorId(repo.turnos[0].id);
        await jest.runAllTimersAsync();
        const resultado = await promise;

        //Devolvió algo (no lanzó error), funcionó :)
        expect(resultado).toBeDefined();
    });

    test('NO debe cancelar turno si falta menos de 1 hora', async () => {
        //Simula que es las 15 horas
        const ahora = new Date("2026-05-10T15:00:00");
        jest.setSystemTime(ahora);

        //el turno es a las 15.30hs menos de 1 hora
        repo.turnos[0] = new Turno(
            new Medico(null, "12345", "Dr.House", null, null, null, null),
            new Paciente(null, "Leo Messi", "35123456", new Date("1995-04-12"), null, null, []),
            new Date("2026-05-10T15:30:00"),
            null,
            EstadoTurno.RESERVADO,
            null,
            0
        );

        const promise = turnoService.cancelarTurnoPorId(repo.turnos[0].id);

        //Verifica que lo devuelto es el error esperado :)
        const expectPromise = expect(promise).rejects.toThrow(ErrorTurnoCancelacionInvalida);

        await jest.runAllTimersAsync();

        await expectPromise;
    });
});