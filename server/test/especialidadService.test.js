import { jest } from '@jest/globals';
import EspecialidadService from '../service/especialidadService.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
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

    test('crea especialidad con repositorio mockeado', async () => {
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

describe('EspecialidadService (integración con datos de seed)', () => {
    let repo;
    let service;
    let cardioId, pediatriaId, dermatologiaId;

    beforeAll(async () => {
        repo = new EspecialidadRepository();
        service = new EspecialidadService({ especialidadRepository: repo });
        
        // Obtener IDs de especialidades que existen después del seed
        const cardio = await repo.buscarPorNombre('Cardiologia');
        const pediatria = await repo.buscarPorNombre('Pediatria');
        const dermatologia = await repo.buscarPorNombre('Dermatologia');
        
        cardioId = cardio?._id.toString();
        pediatriaId = pediatria?._id.toString();
        dermatologiaId = dermatologia?._id.toString();
    });

    beforeEach(() => {
        repo = new EspecialidadRepository();
        service = new EspecialidadService({ especialidadRepository: repo });
    });

    test('crea especialidad con datos válidos', async () => {
        // Crear una nueva especialidad que no conflicte con las existentes
        const payload = { nombre: 'Oftalmologia', duracionTurnoEnMins: 30, costoConsulta: 18000 };
        const resultado = await service.crearEspecialidad(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(resultado.duracionTurnoEnMins).toBe(payload.duracionTurnoEnMins);
        expect(resultado.costoConsulta).toBe(payload.costoConsulta);
    });

    test('rechaza creación si faltan campos', async () => {
        await expect(service.crearEspecialidad({})).rejects.toThrow(ErrorEspecialidadCamposFaltantes);
    });

    test('rechaza creación si ya existe especialidad (normalización)', async () => {
        // "Cardiologia" ya existe en la BD (desde seed.js)
        // intentar crear "Cardiología" (con acento) debe rechazarse por normalización
        const payload = { nombre: 'Cardiología', duracionTurnoEnMins: 30, costoConsulta: 15000 };
        await expect(service.crearEspecialidad(payload)).rejects.toThrow(ErrorEspecialidadYaExiste);
    });

    test('actualizarEspecialidadPorId rechaza si nombre duplicado', async () => {
        // "Pediatria" existe (ID: pediatriaId)
        // "Dermatologia" existe (ID: dermatologiaId)
        // intentar cambiar Dermatologia a "Pediatría" debe fallar
        await expect(service.actualizarEspecialidadPorId(dermatologiaId, { nombre: 'Pediatría' })).rejects.toThrow(ErrorEspecialidadYaExiste);
    });

    test('eliminarEspecialidadPorId lanza not found si no existe', async () => {
        // Intentar eliminar un ID que no existe debe lanzar error
        await expect(service.eliminarEspecialidadPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorEspecialidadNoEncontrada);
    });
});
