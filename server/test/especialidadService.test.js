import { jest } from '@jest/globals';
import EspecialidadService from '../service/especialidadService.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import { createRepoMock } from './mocks.js';
import { ErrorEspecialidadCamposFaltantes, ErrorEspecialidadYaExiste, ErrorEspecialidadNoEncontrada } from '../errors/especialidadErrors.js';

describe('EspecialidadService (unitario)', () => {
    let especialidadRepository;
    let service;

    beforeEach(() => {
        especialidadRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };

        service = new EspecialidadService({ especialidadRepository });
    });

    test('crea especialidad', async () => {
        const payload = { nombre: 'Oftalmologia', duracionTurnoEnMins: 30, costoConsulta: 18000 };
        especialidadRepository.obtenerTodos.mockResolvedValue([]);
        especialidadRepository.crear.mockResolvedValue({ id: 'esp-1', ...payload });

        const resultado = await service.crearEspecialidad(payload);

        expect(especialidadRepository.crear).toHaveBeenCalledWith(payload);
        expect(resultado).toMatchObject(payload);
    });

    test('rechaza creación si faltan campos', async () => {
        await expect(service.crearEspecialidad({})).rejects.toThrow(ErrorEspecialidadCamposFaltantes);
    });

    test('rechaza creación si ya existe especialidad', async () => {
        const payload = { nombre: 'Cardiología', duracionTurnoEnMins: 30, costoConsulta: 15000 };
        especialidadRepository.obtenerTodos.mockResolvedValue([{ nombre: 'Cardiologia' }]);

        await expect(service.crearEspecialidad(payload)).rejects.toThrow(ErrorEspecialidadYaExiste);
        expect(especialidadRepository.crear).not.toHaveBeenCalled();
    });
});

describe('EspecialidadService', () => {
    let repo;
    let service;

    beforeEach(() => {
        // usar helper de mocks para repositorios
        repo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([
                { _id: '1', nombre: 'Cardiologia', duracionTurnoEnMins: 30, costoConsulta: 15000 },
                { _id: '2', nombre: 'Pediatria', duracionTurnoEnMins: 30, costoConsulta: 12000 },
                { _id: '3', nombre: 'Dermatologia', duracionTurnoEnMins: 20, costoConsulta: 10000 }
            ]),
            buscarPorNombre: jest.fn().mockImplementation(async (nombre) => {
                const map = {
                    'Cardiologia': { _id: '1', nombre: 'Cardiologia' },
                    'Pediatria': { _id: '2', nombre: 'Pediatria' },
                    'Dermatologia': { _id: '3', nombre: 'Dermatologia' }
                };
                const key = nombre.normalize ? nombre.normalize('NFD').replace(/\p{Diacritic}/gu, '') : nombre;
                return map[key] || null;
            }),
            crear: jest.fn().mockImplementation(async (payload) => ({ _id: 'new', ...payload })),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === '1') return { _id: '1', nombre: 'Cardiologia' };
                return null;
            })
        });

        service = new EspecialidadService({ especialidadRepository: repo });
    });

    test('crea especialidad con datos válidos', async () => {
        const payload = { nombre: 'Oftalmologia', duracionTurnoEnMins: 30, costoConsulta: 18000 };
        const resultado = await service.crearEspecialidad(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos', async () => {
        await expect(service.crearEspecialidad({})).rejects.toThrow(ErrorEspecialidadCamposFaltantes);
    });

    test('rechaza creación si ya existe especialidad (normalización)', async () => {
        const payload = { nombre: 'Cardiología', duracionTurnoEnMins: 30, costoConsulta: 15000 };
        await expect(service.crearEspecialidad(payload)).rejects.toThrow(ErrorEspecialidadYaExiste);
    });

    test('actualizarEspecialidadPorId rechaza si nombre duplicado', async () => {
        await expect(service.actualizarEspecialidadPorId('3', { nombre: 'Pediatría' })).rejects.toThrow(ErrorEspecialidadYaExiste);
    });

    test('eliminarEspecialidadPorId lanza not found si no existe', async () => {
        await expect(service.eliminarEspecialidadPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorEspecialidadNoEncontrada);
    });
});
