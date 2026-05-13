import { jest } from '@jest/globals';
import PlanService from '../service/planService.js';
import PlanRepository from '../repositories/planRepository.js';
import PracticaRepository from '../repositories/practicaRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import { PlanModel } from '../domain/schemas/PlanSchema.js';
import { NivelCobertura } from '../domain/enums/Enums.js';
import {
    PlanError,
    ErrorPlanYaExiste,
    ErrorPlanNoEncontrado
} from '../errors/planErrors.js';

describe('PlanService (unitario)', () => {
    let planRepository;
    let practicaRepository;
    let especialidadRepository;
    let service;

    beforeEach(() => {
        planRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorNombre: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn(),
            obtenerCoberturasPractica: jest.fn(),
            agregarCoberturaPractica: jest.fn(),
            actualizarCoberturaPractica: jest.fn(),
            eliminarCoberturaPractica: jest.fn(),
            obtenerCoberturasEspecialidad: jest.fn(),
            agregarCoberturaEspecialidad: jest.fn(),
            actualizarCoberturaEspecialidad: jest.fn(),
            eliminarCoberturaEspecialidad: jest.fn()
        };
        practicaRepository = { buscarPorId: jest.fn() };
        especialidadRepository = { buscarPorId: jest.fn() };
        service = new PlanService({
            planRepository,
            practicaRepository,
            especialidadRepository
        });
    });

    test('crea plan con repositorio mockeado', async () => {
        const payload = { nombre: 'Plan Unit' };
        planRepository.buscarPorNombre.mockResolvedValue(null);
        planRepository.crear.mockResolvedValue({ id: 'plan-1', ...payload });

        const resultado = await service.crearPlan(payload);

        expect(planRepository.crear).toHaveBeenCalledWith(payload);
        expect(resultado).toMatchObject(payload);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPlan({})).rejects.toThrow();
    });

    test('rechaza creación si el plan ya existe', async () => {
        planRepository.buscarPorNombre.mockResolvedValue({ id: 'plan-existente', nombre: 'Plan Unit' });

        await expect(service.crearPlan({ nombre: 'Plan Unit' })).rejects.toThrow(ErrorPlanYaExiste);
        expect(planRepository.crear).not.toHaveBeenCalled();
    });
});

describe('PlanService (integración con DB)', () => {
    let planService;
    let planRepo;
    let practicaRepo;
    let especialidadRepo;

    let labSangId, odontoCleanId;
    let planBasicoId;

    beforeAll(async () => {
        planRepo = new PlanRepository();
        practicaRepo = new PracticaRepository();
        especialidadRepo = new EspecialidadRepository();

        planService = new PlanService({
            planRepository: planRepo,
            practicaRepository: practicaRepo,
            especialidadRepository: especialidadRepo
        });

        const practicas = await practicaRepo.obtenerTodos();
        const labSang = practicas.find(p => p.nombre === 'Extracción para análisis de sangre');
        const odontoClean = practicas.find(p => p.nombre === 'Limpieza dental');

        const planes = await planRepo.obtenerTodos();
        const planBasico = planes.find(p => p.nombre === 'Básico');

        labSangId = labSang?._id?.toString();
        odontoCleanId = odontoClean?._id?.toString();
        planBasicoId = planBasico?._id?.toString();
    });

    beforeEach(async () => {
        planRepo = new PlanRepository();
        practicaRepo = new PracticaRepository();
        especialidadRepo = new EspecialidadRepository();

        planService = new PlanService({
            planRepository: planRepo,
            practicaRepository: practicaRepo,
            especialidadRepository: especialidadRepo
        });

        // Limpiar planes de prueba (mantener seed)
        const planes = await PlanModel.find({});
        const planesABorrar = planes.filter(p => {
            return p.nombre !== 'Básico' && p.nombre !== 'Premium';
        });
        if (planesABorrar.length > 0) {
            await PlanModel.deleteMany({ _id: { $in: planesABorrar.map(p => p._id) } });
        }
    });

    test('obtiene todos los planes del seed', async () => {
        const planes = await planService.obtenerPlanes();

        expect(planes).toBeDefined();
        expect(Array.isArray(planes)).toBe(true);
        expect(planes.length).toBeGreaterThanOrEqual(2);
    });

    test('obtiene plan por ID correctamente', async () => {
        if (!planBasicoId) return;

        const plan = await planService.obtenerPlanPorId(planBasicoId);

        expect(plan).toBeDefined();
        expect(plan.nombre).toBe('Básico');
    });

    test('rechaza obtención si plan no existe', async () => {
        await expect(planService.obtenerPlanPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('crea plan con datos válidos', async () => {
        const payload = {
            nombre: `Plan Nuevo ${Date.now()}`,
            coberturasEspecialidad: [],
            coberturasPractica: []
        };

        const resultado = await planService.crearPlan(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(planService.crearPlan({})).rejects.toThrow(PlanError);
    });

    test('rechaza creación si plan ya existe por nombre', async () => {
        await expect(planService.crearPlan({ nombre: 'Básico' })).rejects.toThrow(ErrorPlanYaExiste);
    });

    test('actualiza plan por ID', async () => {
        const planNuevo = await planService.crearPlan({
            nombre: `Plan Test ${Date.now()}`,
            coberturasEspecialidad: [],
            coberturasPractica: []
        });

        const resultado = await planService.actualizarPlanPorId(planNuevo._id.toString(), { 
            nombre: `Plan Actualizado ${Date.now()}` 
        });

        expect(resultado).toBeDefined();
    });

    test('rechaza actualización si plan no existe', async () => {
        await expect(planService.actualizarPlanPorId('507f1f77bcf86cd799999999', { nombre: 'Test' })).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('elimina plan por ID', async () => {
        const planAEliminar = await planService.crearPlan({
            nombre: `Plan Eliminar ${Date.now()}`,
            coberturasEspecialidad: [],
            coberturasPractica: []
        });

        const idAEliminar = planAEliminar._id.toString();
        await planService.eliminarPlanPorId(idAEliminar);

        await expect(planService.obtenerPlanPorId(idAEliminar)).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('agrega cobertura de práctica a un plan', async () => {
        if (!odontoCleanId) {
            console.warn('Práctica de limpieza dental no encontrada');
            return;
        }

        const planNuevo = await planService.crearPlan({
            nombre: `Plan Práctica ${Date.now()}`,
            coberturasEspecialidad: [],
            coberturasPractica: []
        });

        const resultado = await planService.agregarCoberturaPractica(planNuevo._id.toString(), {
            practicaId: odontoCleanId,
            nivel: NivelCobertura.PARCIAL,
            porcentajeCobertura: 75
        });

        expect(resultado).toBeDefined();
    });
});
