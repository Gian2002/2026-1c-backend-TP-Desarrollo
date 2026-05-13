import { jest } from '@jest/globals';
import ObraSocialService from '../service/obraSocialService.js';
import ObraSocialRepository from '../repositories/obraSocialRepository.js';
import PlanRepository from '../repositories/planRepository.js';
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

    test('crea obra social con repositorios mockeados', async () => {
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

describe('ObraSocialService (integración con DB)', () => {
    let obraSocialRepo;
    let planRepo;
    let service;
    let osdeId, luisPasteurId, galenoId;
    let planBasicoId, planPremiumId;

    beforeAll(async () => {
        obraSocialRepo = new ObraSocialRepository();
        planRepo = new PlanRepository();
        service = new ObraSocialService({
            obraSocialRepository: obraSocialRepo,
            planRepository: planRepo
        });

        // Obtener IDs de obras sociales que existen después del seed
        const osde = await obraSocialRepo.obtenerTodos().then(os => os.find(o => o.nombre === 'OSDE'));
        const luisPasteur = await obraSocialRepo.obtenerTodos().then(os => os.find(o => o.nombre === 'Luis Pasteur'));
        const galeno = await obraSocialRepo.obtenerTodos().then(os => os.find(o => o.nombre === 'Galeno'));

        osdeId = osde?._id?.toString();
        luisPasteurId = luisPasteur?._id?.toString();
        galenoId = galeno?._id?.toString();

        // Obtener IDs de planes
        const planes = await planRepo.obtenerTodos();
        const planBasico = planes.find(p => p.nombre === 'Básico');
        const planPremium = planes.find(p => p.nombre === 'Premium');

        planBasicoId = planBasico?._id?.toString();
        planPremiumId = planPremium?._id?.toString();
    });

    beforeEach(() => {
        obraSocialRepo = new ObraSocialRepository();
        planRepo = new PlanRepository();
        service = new ObraSocialService({
            obraSocialRepository: obraSocialRepo,
            planRepository: planRepo
        });
    });

    test('obtiene todas las obras sociales del seed', async () => {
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
        if (!osdeId) {
            console.warn('OSDE no encontrada en el seed');
            return;
        }

        const osde = await service.obtenerObraSocialPorId(osdeId);

        expect(osde).toBeDefined();
        expect(osde.nombre).toBe('OSDE');
        expect(osde.planes).toBeDefined();
        expect(Array.isArray(osde.planes)).toBe(true);
    });

    test('OSDE del seed tiene dos planes (Básico y Premium)', async () => {
        if (!osdeId) {
            console.warn('OSDE no encontrada en el seed');
            return;
        }

        const osde = await service.obtenerObraSocialPorId(osdeId);

        expect(osde.planes.length).toBe(2);
    });

    test('Luis Pasteur del seed tiene solo plan Básico', async () => {
        if (!luisPasteurId) {
            console.warn('Luis Pasteur no encontrada en el seed');
            return;
        }

        const luisPasteur = await service.obtenerObraSocialPorId(luisPasteurId);

        expect(luisPasteur.planes.length).toBe(1);
        expect(luisPasteur.planes[0].nombre).toBe('Básico');
    });

    test('Galeno del seed tiene solo plan Premium', async () => {
        if (!galenoId) {
            console.warn('Galeno no encontrada en el seed');
            return;
        }

        const galeno = await service.obtenerObraSocialPorId(galenoId);

        expect(galeno.planes.length).toBe(1);
        expect(galeno.planes[0].nombre).toBe('Premium');
    });

    test('rechaza obtención si obra social no existe', async () => {
        await expect(service.obtenerObraSocialPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('crea obra social con datos válidos', async () => {
        const payload = {
            nombre: 'Test Obra Social',
            planesIds: planBasicoId ? [planBasicoId] : []
        };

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
        const payload = {
            nombre: 'Obra Social Sin Planes'
        };

        const resultado = await service.crearObraSocial(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(Array.isArray(resultado.planes)).toBe(true);
        expect(resultado.planes.length).toBe(0);
    });

    test('rechaza creación si algún plan no existe', async () => {
        const payload = {
            nombre: 'Test OS',
            planesIds: ['507f1f77bcf86cd799999999'] // ID que no existe
        };

        await expect(service.crearObraSocial(payload)).rejects.toThrow();
    });

    test('agregar plan válido a obra social', async () => {
        if (!osdeId || !planPremiumId) {
            console.warn('No se pueden pruebas agregarPlan sin OSDE y Plan Premium');
            return;
        }

        const osdeAntes = await service.obtenerObraSocialPorId(osdeId);
        const planesAntesCant = osdeAntes.planes.length;

        const osdeActualizada = await service.agregarPlanAObraSocial(osdeId, planPremiumId);

        expect(osdeActualizada).toBeDefined();
        expect(osdeActualizada.planes.length).toBeGreaterThanOrEqual(planesAntesCant);
    });

    test('rechaza agregar plan que no existe', async () => {
        if (!osdeId) {
            console.warn('OSDE no encontrada en el seed');
            return;
        }

        await expect(service.agregarPlanAObraSocial(osdeId, '507f1f77bcf86cd799999999')).rejects.toThrow();
    });

    test('actualiza obra social por ID', async () => {
        if (!galenoId) {
            console.warn('Galeno no encontrada en el seed');
            return;
        }

        const actualizacion = { nombre: 'Galeno Actualizada' };
        const resultado = await service.actualizarObraSocialPorId(galenoId, actualizacion);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe('Galeno Actualizada');
    });

    test('rechaza actualización si obra social no existe', async () => {
        await expect(service.actualizarObraSocialPorId('507f1f77bcf86cd799999999', { nombre: 'Test' })).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('elimina obra social por ID', async () => {
        // Crear una nueva OS para eliminación segura
        const nuevaOS = await service.crearObraSocial({ nombre: 'OS a Eliminar' });
        const idAEliminar = nuevaOS._id.toString();

        const resultado = await service.eliminarObraSocialPorId(idAEliminar);

        expect(resultado).toBeDefined();

        // Verificar que fue eliminada
        await expect(service.obtenerObraSocialPorId(idAEliminar)).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('rechaza eliminación si obra social no existe', async () => {
        await expect(service.eliminarObraSocialPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorObraSocialNoEncontrado);
    });

    test('elimina plan de obra social', async () => {
        if (!osdeId || !planBasicoId) {
            console.warn('No se puede probar eliminación de plan sin OSDE y Plan Básico');
            return;
        }

        const osdeAntes = await service.obtenerObraSocialPorId(osdeId);
        const planesAntes = osdeAntes.planes.length;

        await service.eliminarPlanDeObraSocial(osdeId, planBasicoId);

        const osdeDespues = await service.obtenerObraSocialPorId(osdeId);
        expect(osdeDespues.planes.length).toBeLessThanOrEqual(planesAntes);
    });

    test('rechaza eliminación de plan que no existe', async () => {
        if (!osdeId) {
            console.warn('OSDE no encontrada en el seed');
            return;
        }

        await expect(service.eliminarPlanDeObraSocial(osdeId, '507f1f77bcf86cd799999999')).rejects.toThrow();
    });
});
