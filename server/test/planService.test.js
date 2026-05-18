import { jest } from '@jest/globals';
import PlanService from '../service/planService.js';
import PlanRepository from '../repositories/planRepository.js';
import PracticaRepository from '../repositories/practicaRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import { PlanModel } from '../domain/schemas/PlanSchema.js';
import { NivelCobertura } from '../domain/enums/Enums.js';
import { createRepoMock } from './mocks.js';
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

describe('PlanService', () => {
    let planRepo;
    let practicaRepo;
    let especialidadRepo;
    let service;

    beforeEach(() => {
        const practicas = [
            { _id: 'prac-1', nombre: 'Extracción para análisis de sangre' },
            { _id: 'prac-2', nombre: 'Limpieza dental' }
        ];

        const especialidades = [
            { _id: 'esp-1', nombre: 'Cardiologia' }
        ];

        const planes = [
            { _id: 'plan-basico', nombre: 'Básico', coberturasPractica: [], coberturasEspecialidad: [] },
            { _id: 'plan-premium', nombre: 'Premium', coberturasPractica: [], coberturasEspecialidad: [] }
        ];

        planRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...planes]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                const p = planes.find(p => p._id === id) || null;
                if (!p) return null;
                return Object.assign({}, p, { id: p._id });
            }),
            buscarPorNombre: jest.fn().mockImplementation(async (nombre) => planes.find(p => p.nombre === nombre) || null),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 'plan-' + Math.random().toString(36).slice(2,7), id: undefined, coberturasPractica: [], coberturasEspecialidad: [], ...payload };
                nuevo.id = nuevo._id;
                planes.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const p = planes.find(x => x._id === id || x.id === id);
                if (!p) return null;
                Object.assign(p, data);
                return Object.assign({}, p, { id: p._id });
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = planes.findIndex(x => x._id === id || x.id === id);
                if (idx === -1) return null;
                const [rem] = planes.splice(idx,1);
                return Object.assign({}, rem);
            }),
            obtenerCoberturasPractica: jest.fn().mockImplementation(async (planId) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                return p.coberturasPractica || [];
            }),
            agregarCoberturaPractica: jest.fn().mockImplementation(async (planId, cobertura) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                p.coberturasPractica.push(cobertura);
                return cobertura;
            }),
            actualizarCoberturaPractica: jest.fn().mockImplementation(async (planId, practicaId, datos) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                const c = (p.coberturasPractica || []).find(cp => String(cp?.practica?._id ?? cp?.practica?.id ?? cp?.practica) === String(practicaId));
                if (!c) return null;
                Object.assign(c, datos);
                return c;
            }),
            eliminarCoberturaPractica: jest.fn().mockImplementation(async (planId, practicaId) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                const antes = p.coberturasPractica || [];
                p.coberturasPractica = antes.filter(cp => String(cp?.practica?._id ?? cp?.practica?.id ?? cp?.practica) !== String(practicaId));
                return {};
            }),
            obtenerCoberturasEspecialidad: jest.fn().mockImplementation(async (planId) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                return p.coberturasEspecialidad || [];
            }),
            agregarCoberturaEspecialidad: jest.fn().mockImplementation(async (planId, cobertura) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                p.coberturasEspecialidad.push(cobertura);
                return cobertura;
            }),
            actualizarCoberturaEspecialidad: jest.fn().mockImplementation(async (planId, especialidadId, datos) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                const c = (p.coberturasEspecialidad || []).find(cp => String(cp?.especialidad?._id ?? cp?.especialidad?.id ?? cp?.especialidad) === String(especialidadId));
                if (!c) return null;
                Object.assign(c, datos);
                return c;
            }),
            eliminarCoberturaEspecialidad: jest.fn().mockImplementation(async (planId, especialidadId) => {
                const p = planes.find(x => x._id === planId || x.id === planId);
                if (!p) return null;
                p.coberturasEspecialidad = (p.coberturasEspecialidad || []).filter(cp => String(cp?.especialidad?._id ?? cp?.especialidad?.id ?? cp?.especialidad) !== String(especialidadId));
                return {};
            })
        });

        practicaRepo = createRepoMock({
            buscarPorId: jest.fn().mockImplementation(async (id) => practicas.find(p => p._id === id) || null),
            obtenerTodos: jest.fn().mockResolvedValue([...practicas])
        });

        especialidadRepo = createRepoMock({
            buscarPorId: jest.fn().mockImplementation(async (id) => especialidades.find(e => e._id === id) || null)
        });

        service = new PlanService({ planRepository: planRepo, practicaRepository: practicaRepo, especialidadRepository: especialidadRepo });
    });

    test('obtiene todos los planes', async () => {
        const planes = await service.obtenerPlanes();
        expect(Array.isArray(planes)).toBe(true);
        expect(planes.length).toBeGreaterThanOrEqual(2);
    });

    test('obtiene plan por ID correctamente', async () => {
        const planes = await planRepo.obtenerTodos();
        const id = planes[0]._id;
        const plan = await service.obtenerPlanPorId(id);
        expect(plan).toBeDefined();
        expect(plan.nombre).toBe(planes[0].nombre);
    });

    test('rechaza obtención si plan no existe', async () => {
        await expect(service.obtenerPlanPorId('no-existe')).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('crea plan con datos válidos', async () => {
        const payload = { nombre: `Plan Nuevo ${Date.now()}`, coberturasEspecialidad: [], coberturasPractica: [] };
        const res = await service.crearPlan(payload);
        expect(res).toBeDefined();
        expect(res.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPlan({})).rejects.toThrow(PlanError);
    });

    test('rechaza creación si plan ya existe por nombre', async () => {
        await expect(service.crearPlan({ nombre: 'Básico' })).rejects.toThrow(ErrorPlanYaExiste);
    });

    test('actualiza plan por ID', async () => {
        const nuevo = await service.crearPlan({ nombre: `Plan Test ${Date.now()}`, coberturasEspecialidad: [], coberturasPractica: [] });
        const resultado = await service.actualizarPlanPorId(nuevo._id, { nombre: `Plan Actualizado ${Date.now()}` });
        expect(resultado).toBeDefined();
    });

    test('rechaza actualización si plan no existe', async () => {
        await expect(service.actualizarPlanPorId('no-existe', { nombre: 'Test' })).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('elimina plan por ID', async () => {
        const nuevo = await service.crearPlan({ nombre: `Plan Eliminar ${Date.now()}`, coberturasEspecialidad: [], coberturasPractica: [] });
        const id = nuevo._id;
        await service.eliminarPlanPorId(id);
        await expect(service.obtenerPlanPorId(id)).rejects.toThrow(ErrorPlanNoEncontrado);
    });

    test('agrega cobertura de práctica a un plan', async () => {
        const pract = (await practicaRepo.obtenerTodos())[1];
        const nuevo = await service.crearPlan({ nombre: `Plan Práctica ${Date.now()}`, coberturasEspecialidad: [], coberturasPractica: [] });
        const resultado = await service.agregarCoberturaPractica(nuevo._id, { practicaId: pract._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 75 });
        expect(resultado).toBeDefined();
    });
});
