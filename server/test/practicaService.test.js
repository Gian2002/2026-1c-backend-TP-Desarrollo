import { jest } from '@jest/globals';
import PracticaService from '../service/practicaService.js';
import PracticaRepository from '../repositories/practicaRepository.js';
import { PracticaModel } from '../domain/schemas/PracticaSchema.js';
import {
    ErrorPracticaCamposFaltantes,
    ErrorPracticaYaExiste,
    ErrorPracticaNoEncontrada,
    ErrorPracticaNoEncontradaCodigo,
    ErrorPracticaInvalida
} from '../errors/practicaErrors.js';

import { createRepoMock } from './mocks.js';

describe('PracticaService (unitario)', () => {
    let practicaRepository;
    let service;

    beforeEach(() => {
        practicaRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorCodigo: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };

        service = new PracticaService({ practicaRepository });
    });

    test('crea práctica con repositorio mockeado', async () => {
        const payload = {
            codigo: 'TEST-1',
            nombre: 'Práctica Unit',
            duracionTurnoEnMins: 30,
            costo: 15000
        };

        practicaRepository.obtenerTodos.mockResolvedValue([]);
        practicaRepository.crear.mockResolvedValue({ id: 'pra-1', ...payload });

        const resultado = await service.crearPractica(payload);

        expect(practicaRepository.crear).toHaveBeenCalledWith(payload);
        expect(resultado).toMatchObject(payload);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPractica({})).rejects.toThrow(ErrorPracticaCamposFaltantes);
    });

    test('rechaza creación si ya existe práctica', async () => {
        const payload = {
            codigo: 'TEST-2',
            nombre: 'Extracción para análisis de sangre',
            duracionTurnoEnMins: 30,
            costo: 15000
        };

        practicaRepository.obtenerTodos.mockResolvedValue([{ nombre: 'Extracción para análisis de sangre' }]);

        await expect(service.crearPractica(payload)).rejects.toThrow(ErrorPracticaYaExiste);
        expect(practicaRepository.crear).not.toHaveBeenCalled();
    });
});

describe('PracticaService', () => {
    let practicaRepo;
    let service;

    beforeEach(() => {
        const practicas = [
            { _id: 'p-1', codigo: 'LAB-SANG', nombre: 'Extracción para análisis de sangre', duracionTurnoEnMins: 30, costo: 2000 },
            { _id: 'p-2', codigo: 'OFT-CONTROL', nombre: 'Control oftalmológico', duracionTurnoEnMins: 20, costo: 2500 },
            { _id: 'p-3', codigo: 'ODONTO-CLEAN', nombre: 'Limpieza dental', duracionTurnoEnMins: 40, costo: 3000 }
        ];

        practicaRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...practicas]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === undefined || id === null) return null;
                const p = practicas.find(x => x._id === id || x.id === id);
                if (!p) return null;
                return Object.assign({}, p, { id: p._id });
            }),
            buscarPorCodigo: jest.fn().mockImplementation(async (codigo) => practicas.find(p => p.codigo === codigo) || null),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 'p-' + Math.random().toString(36).slice(2,7), id: undefined, ...payload };
                nuevo.id = nuevo._id;
                practicas.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const p = practicas.find(x => x._id === id || x.id === id);
                if (!p) return null;
                Object.assign(p, data);
                return Object.assign({}, p, { id: p._id });
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = practicas.findIndex(x => x._id === id || x.id === id);
                if (idx === -1) return null;
                const [rem] = practicas.splice(idx, 1);
                return Object.assign({}, rem);
            })
        });

        service = new PracticaService({ practicaRepository: practicaRepo });
    });

    test('obtiene todas las prácticas', async () => {
        const res = await service.obtenerPracticas();
        expect(Array.isArray(res)).toBe(true);
        expect(res.length).toBeGreaterThanOrEqual(3);
    });

    test('obtiene práctica por ID correctamente', async () => {
        const p = await service.obtenerPracticaPorId('p-1');
        expect(p).toBeDefined();
        expect(p.nombre).toBe('Extracción para análisis de sangre');
    });

    test('obtiene práctica por código correctamente', async () => {
        const p = await service.obtenerPracticaPorCodigo('LAB-SANG');
        expect(p).toBeDefined();
        expect(p.nombre).toBe('Extracción para análisis de sangre');
    });

    test('rechaza obtención si práctica no existe', async () => {
        await expect(service.obtenerPracticaPorId('no-existe')).rejects.toThrow(ErrorPracticaNoEncontrada);
        await expect(service.obtenerPracticaPorCodigo('INEXISTENTE')).rejects.toThrow(ErrorPracticaNoEncontradaCodigo);
    });

    test('crea práctica con datos válidos', async () => {
        const payload = { codigo: `TEST-${Date.now()}`, nombre: `Práctica Test ${Date.now()}`, duracionTurnoEnMins: 30, costo: 15000 };
        const res = await service.crearPractica(payload);
        expect(res).toBeDefined();
        expect(res.nombre).toBe(payload.nombre);
        expect(res.duracionTurnoEnMins).toBe(30);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPractica({})).rejects.toThrow(ErrorPracticaCamposFaltantes);
        await expect(service.crearPractica({ codigo: 'TEST', nombre: 'Test' })).rejects.toThrow(ErrorPracticaCamposFaltantes);
    });

    test('rechaza creación si duración es inválida', async () => {
        const payload = { codigo: `TEST-${Date.now()}`, nombre: `Práctica Duración ${Date.now()}`, duracionTurnoEnMins: -10, costo: 15000 };
        await expect(service.crearPractica(payload)).rejects.toThrow(ErrorPracticaInvalida);
    });

    test('rechaza creación si nombre ya existe (normalizado)', async () => {
        const payload = { codigo: `TEST-${Date.now()}`, nombre: 'EXTRACCIÓN PARA ANÁLISIS DE SANGRE', duracionTurnoEnMins: 20, costo: 15000 };
        await expect(service.crearPractica(payload)).rejects.toThrow(ErrorPracticaYaExiste);
    });

    test('actualiza práctica por ID', async () => {
        const nueva = await service.crearPractica({ codigo: `TEST-${Date.now()}`, nombre: `Práctica Actualizable ${Date.now()}`, duracionTurnoEnMins: 20, costo: 10000 });
        const resultado = await service.actualizarPracticaPorId(nueva._id, { duracionTurnoEnMins: 35, costo: 18000 });
        expect(resultado.duracionTurnoEnMins).toBe(35);
        expect(resultado.costo).toBe(18000);
    });

    test('elimina práctica por ID', async () => {
        const nueva = await service.crearPractica({ codigo: `TEST-${Date.now()}`, nombre: `Práctica a Eliminar ${Date.now()}`, duracionTurnoEnMins: 25, costo: 12000 });
        const id = nueva._id;
        const res = await service.eliminarPracticaPorId(id);
        expect(res).toBeDefined();
        await expect(service.obtenerPracticaPorId(id)).rejects.toThrow(ErrorPracticaNoEncontrada);
    });
});
