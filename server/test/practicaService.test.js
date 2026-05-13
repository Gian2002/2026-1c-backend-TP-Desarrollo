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

describe('PracticaService (integración con DB)', () => {
    let practicaService;
    let practicaRepo;

    let labSangId, oftControlId, odontoCleanId;

    beforeAll(async () => {
        practicaRepo = new PracticaRepository();
        practicaService = new PracticaService({ practicaRepository: practicaRepo });

        const practicas = await practicaRepo.obtenerTodos();
        const labSang = practicas.find(p => p.nombre === 'Extracción para análisis de sangre');
        const oftControl = practicas.find(p => p.nombre === 'Control oftalmológico');
        const odontoClean = practicas.find(p => p.nombre === 'Limpieza dental');

        labSangId = labSang?._id?.toString();
        oftControlId = oftControl?._id?.toString();
        odontoCleanId = odontoClean?._id?.toString();
    });

    beforeEach(async () => {
        practicaRepo = new PracticaRepository();
        practicaService = new PracticaService({ practicaRepository: practicaRepo });

        // Limpiar prácticas de prueba (mantener seed)
        const practicas = await PracticaModel.find({});
        const practicasABorrar = practicas.filter(p => {
            return !['LAB-SANG', 'OFT-CONTROL', 'ODONTO-CLEAN'].includes(p.codigo);
        });
        if (practicasABorrar.length > 0) {
            await PracticaModel.deleteMany({ _id: { $in: practicasABorrar.map(p => p._id) } });
        }
    });

    test('obtiene todas las prácticas del seed', async () => {
        const practicas = await practicaService.obtenerPracticas();

        expect(practicas).toBeDefined();
        expect(Array.isArray(practicas)).toBe(true);
        expect(practicas.length).toBeGreaterThanOrEqual(3);
    });

    test('obtiene práctica por ID correctamente', async () => {
        if (!labSangId) {
            console.warn('Práctica del seed no encontrada');
            return;
        }

        const practica = await practicaService.obtenerPracticaPorId(labSangId);

        expect(practica).toBeDefined();
        expect(practica.nombre).toBe('Extracción para análisis de sangre');
    });

    test('obtiene práctica por código correctamente', async () => {
        const practica = await practicaService.obtenerPracticaPorCodigo('LAB-SANG');

        expect(practica).toBeDefined();
        expect(practica.nombre).toBe('Extracción para análisis de sangre');
    });

    test('rechaza obtención si práctica no existe', async () => {
        await expect(practicaService.obtenerPracticaPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorPracticaNoEncontrada);
        await expect(practicaService.obtenerPracticaPorCodigo('INEXISTENTE')).rejects.toThrow(ErrorPracticaNoEncontradaCodigo);
    });

    test('crea práctica con datos válidos', async () => {
        const payload = {
            codigo: `TEST-${Date.now()}`,
            nombre: `Práctica Test ${Date.now()}`,
            duracionTurnoEnMins: 30,
            costo: 15000
        };

        const resultado = await practicaService.crearPractica(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(resultado.duracionTurnoEnMins).toBe(30);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(practicaService.crearPractica({})).rejects.toThrow(ErrorPracticaCamposFaltantes);
        await expect(practicaService.crearPractica({ codigo: 'TEST', nombre: 'Test' })).rejects.toThrow(ErrorPracticaCamposFaltantes);
    });

    test('rechaza creación si duración es inválida', async () => {
        const payload = {
            codigo: `TEST-${Date.now()}`,
            nombre: `Práctica Duración ${Date.now()}`,
            duracionTurnoEnMins: -10,  // Inválido: debe ser > 0
            costo: 15000
        };

        try {
            await practicaService.crearPractica(payload);
            fail('Debería haber lanzado un error');
        } catch (error) {
            expect(error.constructor.name).toBe('ErrorPracticaInvalida');
        }
    });

    test('rechaza creación si nombre ya existe (normalizado)', async () => {
        const payload = {
            codigo: `TEST-${Date.now()}`,
            nombre: 'EXTRACCIÓN PARA ANÁLISIS DE SANGRE',  // Mismo nombre del seed (diferente case)
            duracionTurnoEnMins: 20,
            costo: 15000
        };

        await expect(practicaService.crearPractica(payload)).rejects.toThrow(ErrorPracticaYaExiste);
    });

    test('actualiza práctica por ID', async () => {
        const nuevaPractica = await practicaService.crearPractica({
            codigo: `TEST-${Date.now()}`,
            nombre: `Práctica Actualizable ${Date.now()}`,
            duracionTurnoEnMins: 20,
            costo: 10000
        });

        const actualizacion = { duracionTurnoEnMins: 35, costo: 18000 };
        const resultado = await practicaService.actualizarPracticaPorId(nuevaPractica._id.toString(), actualizacion);

        expect(resultado.duracionTurnoEnMins).toBe(35);
        expect(resultado.costo).toBe(18000);
    });

    test('elimina práctica por ID', async () => {
        const practicaAEliminar = await practicaService.crearPractica({
            codigo: `TEST-${Date.now()}`,
            nombre: `Práctica a Eliminar ${Date.now()}`,
            duracionTurnoEnMins: 25,
            costo: 12000
        });

        const idAEliminar = practicaAEliminar._id.toString();
        const resultado = await practicaService.eliminarPracticaPorId(idAEliminar);

        expect(resultado).toBeDefined();

        await expect(practicaService.obtenerPracticaPorId(idAEliminar)).rejects.toThrow(ErrorPracticaNoEncontrada);
    });
});
