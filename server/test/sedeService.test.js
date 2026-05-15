import { jest } from '@jest/globals';
import SedeService from '../service/sedeService.js';
import SedeRepository from '../repositories/sedeRepository.js';
import { SedeModel } from '../domain/schemas/SedeSchema.js';
import { createRepoMock } from './mocks.js';
import {
    ErrorSedeCamposFaltantes,
    ErrorSedeYaExiste,
    ErrorSedeNoEncontrada
} from '../errors/sedeErrors.js';


describe('SedeService (unitario)', () => {
    let sedeRepository;
    let service;

    beforeEach(() => {
        sedeRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };

        service = new SedeService({ sedeRepository });
    });

    test('crea sede con repositorio mockeado', async () => {
        const payload = { nombre: 'Sede Unit', direccion: 'Calle 123' };
        sedeRepository.buscarPorNombre.mockResolvedValue(null);
        sedeRepository.crear.mockResolvedValue({ id: 'sede-1', ...payload });

        const resultado = await service.crearSede(payload);

        expect(sedeRepository.crear).toHaveBeenCalledWith(payload);
        expect(resultado).toMatchObject(payload);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearSede({})).rejects.toThrow(ErrorSedeCamposFaltantes);
    });

    test('rechaza creación si la sede ya existe', async () => {
        const payload = { nombre: 'Sede Centro', direccion: 'Otra dirección' };
        sedeRepository.buscarPorNombre.mockResolvedValue({ id: 'sede-existente', nombre: 'Sede Centro' });

        await expect(service.crearSede(payload)).rejects.toThrow(ErrorSedeYaExiste);
        expect(sedeRepository.crear).not.toHaveBeenCalled();
    });
});

describe('SedeService (integración con DB)', () => {

describe('SedeService', () => {
    let sedeRepo;
    let service;

    beforeEach(() => {
        const sedes = [
            { _id: 's-1', nombre: 'Sede Centro', direccion: 'Av. Siempreviva 123' },
            { _id: 's-2', nombre: 'Sede Norte', direccion: 'Calle Norte 45' }
        ];

        sedeRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...sedes]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === undefined || id === null) return null;
                const s = sedes.find(x => x._id === id || x.id === id);
                if (!s) return null;
                return Object.assign({}, s, { id: s._id });
            }),
            buscarPorNombre: jest.fn().mockImplementation(async (nombre) => sedes.find(s => s.nombre === nombre) || null),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 's-' + Math.random().toString(36).slice(2,7), id: undefined, ...payload };
                nuevo.id = nuevo._id;
                sedes.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const s = sedes.find(x => x._id === id || x.id === id);
                if (!s) return null;
                Object.assign(s, data);
                return Object.assign({}, s, { id: s._id });
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = sedes.findIndex(x => x._id === id || x.id === id);
                if (idx === -1) return null;
                const [rem] = sedes.splice(idx,1);
                return Object.assign({}, rem);
            })
        });

        service = new SedeService({ sedeRepository: sedeRepo });
    });

    test('obtiene todas las sedes', async () => {
        const res = await service.obtenerSedes();
        expect(Array.isArray(res)).toBe(true);
        expect(res.length).toBeGreaterThanOrEqual(2);
    });

    test('obtiene sede por ID correctamente', async () => {
        const s = await service.obtenerSedePorId('s-1');
        expect(s).toBeDefined();
        expect(s.nombre).toBe('Sede Centro');
        expect(s.direccion).toBe('Av. Siempreviva 123');
    });

    test('obtiene sede por nombre correctamente', async () => {
        const s = await service.obtenerSedePorNombre('Sede Centro');
        expect(s).toBeDefined();
        expect(s.nombre).toBe('Sede Centro');
    });

    test('rechaza obtención si sede no existe', async () => {
        await expect(service.obtenerSedePorId('no-existe')).rejects.toThrow(ErrorSedeNoEncontrada);
    });

    test('crea sede con datos válidos', async () => {
        const payload = { nombre: `Sede Test ${Date.now()}`, direccion: `Calle Test ${Date.now()}` };
        const res = await service.crearSede(payload);
        expect(res).toBeDefined();
        expect(res.nombre).toBe(payload.nombre);
        expect(res.direccion).toBe(payload.direccion);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearSede({})).rejects.toThrow(ErrorSedeCamposFaltantes);
        await expect(service.crearSede({ nombre: 'Test' })).rejects.toThrow(ErrorSedeCamposFaltantes);
        await expect(service.crearSede({ direccion: 'Calle Test' })).rejects.toThrow(ErrorSedeCamposFaltantes);
    });

    test('rechaza creación si sede ya existe por nombre', async () => {
        await expect(service.crearSede({ nombre: 'Sede Centro', direccion: 'Otra' })).rejects.toThrow(ErrorSedeYaExiste);
    });

    test('actualiza sede por ID', async () => {
        const nueva = await service.crearSede({ nombre: `Sede Actualizable ${Date.now()}`, direccion: 'Dirección Original' });
        const res = await service.actualizarSedePorId(nueva._id, { direccion: 'Dirección Actualizada' });
        expect(res.direccion).toBe('Dirección Actualizada');
    });

    test('elimina sede por ID', async () => {
        const nueva = await service.crearSede({ nombre: `Sede a Eliminar ${Date.now()}`, direccion: 'Dirección a Eliminar' });
        const id = nueva._id;
        const resultado = await service.eliminarSedePorId(id);
        expect(resultado).toBeDefined();
        await expect(service.obtenerSedePorId(id)).rejects.toThrow(ErrorSedeNoEncontrada);
    });
    });
});
