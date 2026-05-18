import { jest } from '@jest/globals';
import ObraSocialService from '../service/obraSocialService.js';
import ObraSocialRepository from '../repositories/obraSocialRepository.js';
import PlanRepository from '../repositories/planRepository.js';
import { createRepoMock } from './mocks.js';
import {
    ErrorObraSocialCamposFaltantes,
    ErrorObraSocialYaExiste,
    ErrorObraSocialNoEncontrado
} from '../errors/obraSocialErrors.js';

describe('ObraSocialService (unitario)', () => {
    let obraSocialRepository;
    let planRepository;
    let service;

    beforeEach(() => {
        obraSocialRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            crear: jest.fn(),
            eliminarPorId: jest.fn(),
            actualizarPorId: jest.fn(),
            agregarPlanAObraSocial: jest.fn(),
            eliminarPlanDeObraSocial: jest.fn()
        };
        planRepository = {
            buscarPorId: jest.fn()
        };

        service = new ObraSocialService({
            obraSocialRepository,
            planRepository
        });
    });

    test('crea obra social', async () => {
        const payload = { nombre: 'OS Unit', planesIds: ['plan-1'] };
        obraSocialRepository.buscarPorId.mockResolvedValue(null);
        planRepository.buscarPorId.mockResolvedValue({ id: 'plan-1', nombre: 'Plan Unit' });
        obraSocialRepository.crear.mockResolvedValue({ id: 'os-1', nombre: 'OS Unit', planes: [{ id: 'plan-1' }] });

        const resultado = await service.crearObraSocial(payload);

        expect(obraSocialRepository.crear).toHaveBeenCalled();
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearObraSocial({})).rejects.toThrow(ErrorObraSocialCamposFaltantes);
    });

    test('rechaza agregar plan si no existe', async () => {
        planRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.agregarPlanAObraSocial('os-1', 'plan-inexistente')).rejects.toThrow('Plan no encontrado');
    });
});

describe('ObraSocialService (simulado)', () => {
    let obraSocialRepo;
    let planRepo;
    let service;

    beforeEach(() => {
        // datos en memoria
        const plans = [
            { _id: 'plan-basico', nombre: 'Básico' },
            { _id: 'plan-premium', nombre: 'Premium' }
        ];

        const obras = [
            { _id: 'os-1', nombre: 'OSDE', planes: [plans[0], plans[1]] },
            { _id: 'os-2', nombre: 'Luis Pasteur', planes: [plans[0]] },
            { _id: 'os-3', nombre: 'Galeno', planes: [plans[1]] }
        ];

        obraSocialRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...obras]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === undefined || id === null) return null;
                const o = obras.find(o => o._id === id || o.id === id);
                if (!o) return null;
                return Object.assign({}, o, { id: o._id });
            }),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 'os-' + Math.random().toString(36).slice(2,7), id: undefined, planes: [], ...payload };
                nuevo.id = nuevo._id;
                obras.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = obras.findIndex(o => o._id === id || o.id === id);
                if (idx === -1) return null;
                const [rem] = obras.splice(idx,1);
                return Object.assign({}, rem);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const o = obras.find(x => x._id === id || x.id === id);
                if (!o) return null;
                Object.assign(o, data);
                return Object.assign({}, o, { id: o._id });
            }),
            agregarPlanAObraSocial: jest.fn().mockImplementation(async (obraId, planParam) => {
                const obra = obras.find(o => o._id === obraId || o.id === obraId);
                let plan = null;
                if (planParam && typeof planParam === 'object') plan = planParam._id ? plans.find(p => p._id === planParam._id) : null;
                else plan = plans.find(p => p._id === planParam || p.id === planParam);
                if (!obra) throw new Error('Obra social no encontrada');
                if (!plan) throw new Error('Plan no encontrado');
                if (!obra.planes.some(p => p._id === plan._id)) obra.planes.push(plan);
                return Object.assign({}, obra, { id: obra._id });
            }),
            eliminarPlanDeObraSocial: jest.fn().mockImplementation(async (obraId, planId) => {
                const obra = obras.find(o => o._id === obraId);
                if (!obra) throw new Error('Obra social no encontrada');
                obra.planes = obra.planes.filter(p => p._id !== planId);
                return obra;
            })
        });

        planRepo = createRepoMock({
            obtenerTodos: jest.fn().mockResolvedValue([...plans]),
            buscarPorId: jest.fn().mockImplementation(async (id) => plans.find(p => p._id === id) || null)
        });

        service = new ObraSocialService({ obraSocialRepository: obraSocialRepo, planRepository: planRepo });
    });

    test('obtiene todas las obras sociales', async () => {
        const obrasSociales = await service.obtenerObrasSociales();
        expect(obrasSociales).toBeDefined();
        expect(Array.isArray(obrasSociales)).toBe(true);
        expect(obrasSociales.length).toBeGreaterThanOrEqual(3);
        const nombres = obrasSociales.map(os => os.nombre);
        expect(nombres).toContain('OSDE');
        expect(nombres).toContain('Luis Pasteur');
        expect(nombres).toContain('Galeno');
    });

    test('obtiene obra social por ID correctamente', async () => {
        const osde = await service.obtenerObraSocialPorId('os-1');
        expect(osde).toBeDefined();
        expect(osde.nombre).toBe('OSDE');
        expect(osde.planes).toBeDefined();
        expect(Array.isArray(osde.planes)).toBe(true);
    });

    test('OSDE tiene dos planes (Básico y Premium)', async () => {
        const osde = await service.obtenerObraSocialPorId('os-1');
        expect(osde.planes.length).toBe(2);
    });

    test('Luis Pasteur tiene solo plan Básico', async () => {
        const luis = await service.obtenerObraSocialPorId('os-2');
        expect(luis.planes.length).toBe(1);
        expect(luis.planes[0].nombre).toBe('Básico');
    });

    test('Galeno tiene solo plan Premium', async () => {
        const gal = await service.obtenerObraSocialPorId('os-3');
        expect(gal.planes.length).toBe(1);
        expect(gal.planes[0].nombre).toBe('Premium');
    });

    test('rechaza obtención si obra social no existe', async () => {
        await expect(service.obtenerObraSocialPorId('no-existe')).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('crea obra social con datos válidos', async () => {
        const payload = { nombre: 'Test Obra Social', planesIds: ['plan-basico'] };
        const resultado = await service.crearObraSocial(payload);
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(Array.isArray(resultado.planes)).toBe(true);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearObraSocial({})).rejects.toThrow(ErrorObraSocialCamposFaltantes);
        await expect(service.crearObraSocial({ nombre: '' })).rejects.toThrow(ErrorObraSocialCamposFaltantes);
    });

    test('crea obra social sin planes', async () => {
        const payload = { nombre: 'Obra Social Sin Planes' };
        const resultado = await service.crearObraSocial(payload);
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(Array.isArray(resultado.planes)).toBe(true);
        expect(resultado.planes.length).toBe(0);
    });

    test('rechaza creación si algún plan no existe', async () => {
        const payload = { nombre: 'Test OS', planesIds: ['plan-no-existe'] };
        await expect(service.crearObraSocial(payload)).rejects.toThrow();
    });

    test('agregar plan válido a obra social', async () => {
        const osdeAntes = await service.obtenerObraSocialPorId('os-1');
        const planesAntesCant = osdeAntes.planes.length;
        const osdeActualizada = await service.agregarPlanAObraSocial('os-2', 'plan-premium');
        expect(osdeActualizada).toBeDefined();
        expect(osdeActualizada.planes.length).toBeGreaterThanOrEqual(planesAntesCant);
    });

    test('rechaza agregar plan que no existe', async () => {
        await expect(service.agregarPlanAObraSocial('os-1', 'plan-no-existe')).rejects.toThrow();
    });

    test('actualiza obra social por ID', async () => {
        const resultado = await service.actualizarObraSocialPorId('os-3', { nombre: 'Galeno Actualizada' });
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe('Galeno Actualizada');
    });

    test('rechaza actualización si obra social no existe', async () => {
        await expect(service.actualizarObraSocialPorId('no-existe', { nombre: 'Test' })).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('elimina obra social por ID', async () => {
        const nuevaOS = await service.crearObraSocial({ nombre: 'OS a Eliminar' });
        const idAEliminar = nuevaOS._id.toString();
        const resultado = await service.eliminarObraSocialPorId(idAEliminar);
        expect(resultado).toBeDefined();
        await expect(service.obtenerObraSocialPorId(idAEliminar)).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('rechaza eliminación si obra social no existe', async () => {
        await expect(service.eliminarObraSocialPorId('no-existe')).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('elimina plan de obra social', async () => {
        const osdeAntes = await service.obtenerObraSocialPorId('os-1');
        const planesAntes = osdeAntes.planes.length;
        await service.eliminarPlanDeObraSocial('os-1', 'plan-basico');
        const osdeDespues = await service.obtenerObraSocialPorId('os-1');
        expect(osdeDespues.planes.length).toBeLessThanOrEqual(planesAntes);
    });

    test('rechaza eliminación de plan que no existe', async () => {
        await expect(service.eliminarPlanDeObraSocial('os-1', 'plan-no-existe')).rejects.toThrow();
    });
});
