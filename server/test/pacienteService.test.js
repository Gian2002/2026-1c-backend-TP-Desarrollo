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
    ErrorPacienteNoEncontrado,
    ErrorPacienteInvalido
} from '../errors/pacienteErrors.js';
import { ErrorUsuarioNoEncontrado } from '../errors/usuarioErrors.js';
import { pacienteDTO } from '../dtos/pacienteDTO.js';
import {
    ErrorTurnoCancelacionInvalida,
    ErrorReservaSlotNoDisponible
} from '../errors/turnoErrors.js';

const generarDniValido = () => String(10000000 + Math.floor(Math.random() * 90000000));

describe('PacienteService (unitario)', () => {
    let pacienteRepository;
    let usuarioRepository;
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
        usuarioRepository = { buscarPorId: jest.fn() };
        obraSocialRepository = { buscarPorId: jest.fn() };
        planRepository = { buscarPorId: jest.fn() };

        service = new PacienteService({
            pacienteRepository,
            usuarioRepository,
            obraSocialRepository,
            planRepository
        });
    });

    test('crea paciente con repositorios mockeados', async () => {
        const payload = {
            usuario: 'user-1',
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01',
            obraSocialId: 'os-1',
            planId: 'plan-1'
        };

        usuarioRepository.buscarPorId.mockResolvedValue({ id: 'user-1' });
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

    test('rechaza creación si falta el usuario', async () => {
        await expect(service.crearPaciente({
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01'
        })).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si el usuario no existe en la BD', async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(null);
        pacienteRepository.buscarPorDni.mockResolvedValue(null);

        await expect(service.crearPaciente({
            usuario: 'inexistente',
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01'
        })).rejects.toThrow(ErrorUsuarioNoEncontrado);
        expect(pacienteRepository.crear).not.toHaveBeenCalled();
    });

    test('rechaza fechaNacimiento en formato datetime ISO', () => {
        // La validación de formato es sincrónica (igual que validarNombre/validarMatricula
        // en MedicoService), por eso se testea con la forma sincrónica.
        expect(() => service.crearPaciente({
            usuario: 'user-1',
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01T00:00:00.000Z'
        })).toThrow(ErrorPacienteInvalido);
    });

    test('acepta fechaNacimiento en formato YYYY-MM-DD', async () => {
        usuarioRepository.buscarPorId.mockResolvedValue({ id: 'user-1' });
        pacienteRepository.buscarPorDni.mockResolvedValue(null);
        obraSocialRepository.buscarPorId.mockResolvedValue(null);
        planRepository.buscarPorId.mockResolvedValue(null);
        pacienteRepository.crear.mockResolvedValue({ id: 'pac-1' });

        await expect(service.crearPaciente({
            usuario: 'user-1',
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01'
        })).resolves.toBeDefined();
    });

    test('rechaza creación si el DNI ya existe', async () => {
        usuarioRepository.buscarPorId.mockResolvedValue({ id: 'user-1' });
        pacienteRepository.buscarPorDni.mockResolvedValue({ id: 'pac-existente', dni: '40111222' });

        await expect(service.crearPaciente({
            usuario: 'user-1',
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01'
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
    let usuarioRepo;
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

        usuarioRepo = createRepoMock({
            buscarPorId: jest.fn().mockResolvedValue({ id: 'u1' })
        });

        service = new PacienteService({ pacienteRepository: pacienteRepo, usuarioRepository: usuarioRepo, obraSocialRepository: obraSocialRepo, planRepository: planRepo });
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
        const payload = { usuario: 'u1', nombre: 'Test Pac', dni: '50123456', fechaNacimiento: '1990-01-01' };
        const resultado = await service.crearPaciente(payload);
        expect(resultado).toBeDefined();
        expect(resultado.dni).toBe(payload.dni);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPaciente({})).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si DNI ya existe', async () => {
        await expect(service.crearPaciente({ usuario: 'u1', nombre: 'Paciente Dup', dni: '35123456', fechaNacimiento: '1990-01-01' })).rejects.toThrow(ErrorPacienteYaExiste);
    });

    test('actualiza paciente por ID', async () => {
        const nuevo = await service.crearPaciente({ usuario: 'u1', nombre: 'Upd Pac', dni: '60123456', fechaNacimiento: '1991-02-02' });
        const res = await service.actualizarPacientePorId(nuevo._id, { nombre: 'Upd Pac Updated' }, { rol: 'admin' });
        expect(res.nombre).toBe('Upd Pac Updated');
    });

    test('rechaza actualización si paciente no existe', async () => {
        await expect(service.actualizarPacientePorId('no-existe', { nombre: 'Test' }, { rol: 'admin' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('elimina paciente por ID', async () => {
        const nuevo = await service.crearPaciente({ usuario: 'u1', nombre: 'Eliminar Pac', dni: '70123456', fechaNacimiento: '1993-03-03' });
        const id = nuevo._id;
        const res = await service.eliminarPacientePorId(id, { rol: 'admin' });
        expect(res).toBeDefined();
        await expect(service.obtenerPacientePorId(id, { rol: 'admin' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('rechaza eliminación si paciente no existe', async () => {
        await expect(service.eliminarPacientePorId('no-existe')).rejects.toThrow(ErrorPacienteNoEncontrado);
    });
});

describe('pacienteDTO (formato de fecha)', () => {
    test('formatea fechaNacimiento a YYYY-MM-DD cuando viene como Date', () => {
        const dto = pacienteDTO({
            id: 'pac-1',
            nombre: 'Juan',
            dni: '30111222',
            fechaNacimiento: new Date('1990-05-20T00:00:00.000Z')
        });
        expect(dto.fechaNacimiento).toBe('1990-05-20');
    });

    test('deja fechaNacimiento como YYYY-MM-DD si ya viene como string de fecha', () => {
        const dto = pacienteDTO({
            id: 'pac-1',
            nombre: 'Juan',
            dni: '30111222',
            fechaNacimiento: '1990-05-20'
        });
        expect(dto.fechaNacimiento).toBe('1990-05-20');
    });
});
