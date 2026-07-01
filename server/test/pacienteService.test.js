import { jest } from '@jest/globals';
import PacienteService from '../service/pacienteService.js';
import TurnoService from '../service/turnoService.js';
import PacienteRepository from '../repositories/pacienteRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import SedeRepository from '../repositories/sedeRepository.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import { createRepoMock } from './mocks.js';
import {
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste,
    ErrorPacienteNoEncontrado
} from '../errors/pacienteErrors.js';
import {
    ErrorTurnoCancelacionInvalida,
    ErrorReservaSlotNoDisponible
} from '../errors/turnoErrors.js';

const generarDniValido = () => String(10000000 + Math.floor(Math.random() * 90000000));

describe('PacienteService (unitario)', () => {
    let pacienteRepository;
    let obraSocialRepository;
    let planRepository;
    let service;

    beforeEach(() => {
        pacienteRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorDni: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };
        obraSocialRepository = { buscarPorId: jest.fn() };
        planRepository = { buscarPorId: jest.fn() };

        service = new PacienteService({
            pacienteRepository,
            obraSocialRepository,
            planRepository
        });
    });

    test('crea paciente con repositorios mockeados', async () => {
        const payload = {
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01T00:00:00.000Z',
            obraSocialId: 'os-1',
            planId: 'plan-1'
        };

        pacienteRepository.buscarPorDni.mockResolvedValue(null);
        obraSocialRepository.buscarPorId.mockResolvedValue({ id: 'os-1', nombre: 'OS Unit' });
        planRepository.buscarPorId.mockResolvedValue({ id: 'plan-1', nombre: 'Plan Unit' });
        pacienteRepository.crear.mockResolvedValue({ id: 'pac-1', ...payload });

        const resultado = await service.crearPaciente(payload);

        expect(pacienteRepository.crear).toHaveBeenCalled();
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPaciente({})).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si el DNI ya existe', async () => {
        pacienteRepository.buscarPorDni.mockResolvedValue({ id: 'pac-existente', dni: '40111222' });

        await expect(service.crearPaciente({
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01T00:00:00.000Z'
        })).rejects.toThrow(ErrorPacienteYaExiste);
    });

    test('al actualizar dispara el recálculo de costos de turnos con el paciente actualizado', async () => {
        const turnoService = { recalcularCostosPorPaciente: jest.fn().mockResolvedValue([]) };
        service = new PacienteService({
            pacienteRepository,
            obraSocialRepository,
            planRepository,
            turnoService
        });

        const pacienteActualizado = { id: 'pac-1', dni: '40111222', plan: { id: 'plan-2' } };
        pacienteRepository.buscarPorId.mockResolvedValue({ id: 'pac-1', dni: '40111222' });
        planRepository.buscarPorId.mockResolvedValue({ id: 'plan-2', nombre: 'Plan 2' });
        pacienteRepository.actualizarPorId.mockResolvedValue(pacienteActualizado);

        const resultado = await service.actualizarPacientePorId('pac-1', { planId: 'plan-2' }, { rol: 'admin' });

        expect(turnoService.recalcularCostosPorPaciente).toHaveBeenCalledWith(pacienteActualizado);
        expect(resultado).toBe(pacienteActualizado);
    });
});

describe('PacienteService (simulado', () => {
    let pacienteRepo;
    let obraSocialRepo;
    let planRepo;
    let service;

    beforeEach(() => {
        const plans = [
            { _id: 'plan-1', nombre: 'Plan 1' },
            { _id: 'plan-2', nombre: 'Plan 2' }
        ];

        const obras = [
            { _id: 'os-1', nombre: 'OSDE' },
            { _id: 'os-2', nombre: 'Obra X' }
        ];

        const pacientes = [
            { _id: 'pac-1', nombre: 'Leo Messi', dni: '35123456', fechaNacimiento: '1987-06-24T00:00:00.000Z' , obraSocial: obras[0], plan: plans[0]},
            { _id: 'pac-2', nombre: 'Carolina Lorenzini', dni: '40123456', fechaNacimiento: '1992-04-10T00:00:00.000Z', obraSocial: null, plan: null }
        ];

        pacienteRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...pacientes]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === undefined || id === null) return null;
                const p = pacientes.find(x => x._id === id || x.id === id);
                if (!p) return null;
                return Object.assign({}, p, { id: p._id });
            }),
            buscarPorDni: jest.fn().mockImplementation(async (dni) => pacientes.find(p => p.dni === dni) || null),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 'pac-' + Math.random().toString(36).slice(2,7), id: undefined, historialEstados: [], ...payload };
                nuevo.id = nuevo._id;
                pacientes.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const p = pacientes.find(x => x._id === id || x.id === id);
                if (!p) return null;
                Object.assign(p, data);
                return Object.assign({}, p, { id: p._id });
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = pacientes.findIndex(x => x._id === id || x.id === id);
                if (idx === -1) return null;
                const [rem] = pacientes.splice(idx, 1);
                return Object.assign({}, rem);
            })
        });

        obraSocialRepo = createRepoMock({
            buscarPorId: jest.fn().mockImplementation(async (id) => obras.find(o => o._id === id) || null)
        });

        planRepo = createRepoMock({
            buscarPorId: jest.fn().mockImplementation(async (id) => plans.find(p => p._id === id) || null)
        });

        service = new PacienteService({ pacienteRepository: pacienteRepo, obraSocialRepository: obraSocialRepo, planRepository: planRepo });
    });

    test('obtiene todos los pacientes', async () => {
        const pacientes = await service.obtenerPacientes();
        expect(Array.isArray(pacientes)).toBe(true);
        expect(pacientes.length).toBeGreaterThanOrEqual(2);
    });

    test('obtiene paciente por ID correctamente', async () => {
        const p = await service.obtenerPacientePorId('pac-1', { rol: 'admin' });
        expect(p).toBeDefined();
        expect(p.nombre).toBe('Leo Messi');
    });

    test('rechaza obtención si paciente no existe', async () => {
        await expect(service.obtenerPacientePorId('no-existe', { rol: 'admin' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('crea paciente con datos válidos', async () => {
        const payload = { nombre: 'Test Pac', dni: '50123456', fechaNacimiento: '1990-01-01T00:00:00.000Z' };
        const resultado = await service.crearPaciente(payload);
        expect(resultado).toBeDefined();
        expect(resultado.dni).toBe(payload.dni);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPaciente({})).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si DNI ya existe', async () => {
        await expect(service.crearPaciente({ nombre: 'Paciente Dup', dni: '35123456', fechaNacimiento: '1990-01-01T00:00:00.000Z' })).rejects.toThrow(ErrorPacienteYaExiste);
    });

    test('actualiza paciente por ID', async () => {
        const nuevo = await service.crearPaciente({ nombre: 'Upd Pac', dni: '60123456', fechaNacimiento: '1991-02-02T00:00:00.000Z' });
        const res = await service.actualizarPacientePorId(nuevo._id, { nombre: 'Upd Pac Updated' }, { rol: 'admin' });
        expect(res.nombre).toBe('Upd Pac Updated');
    });

    test('rechaza actualización si paciente no existe', async () => {
        await expect(service.actualizarPacientePorId('no-existe', { nombre: 'Test' }, { rol: 'admin' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('elimina paciente por ID', async () => {
        const nuevo = await service.crearPaciente({ nombre: 'Eliminar Pac', dni: '70123456', fechaNacimiento: '1993-03-03T00:00:00.000Z' });
        const id = nuevo._id;
        const res = await service.eliminarPacientePorId(id, { rol: 'admin' });
        expect(res).toBeDefined();
        await expect(service.obtenerPacientePorId(id, { rol: 'admin' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('rechaza eliminación si paciente no existe', async () => {
        await expect(service.eliminarPacientePorId('no-existe')).rejects.toThrow(ErrorPacienteNoEncontrado);
    });
});
