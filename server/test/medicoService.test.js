import { jest } from '@jest/globals';
import MedicoService from '../service/medicoService.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadService from '../service/especialidadService.js';
import SedeService from '../service/sedeService.js';
import PracticaService from '../service/practicaService.js';
import { ErrorMedicoCamposFaltantes, ErrorMedicoYaExiste, ErrorMedicoNoEncontrado, ErrorMatriculaInvalida, ErrorNombreInvalido } from '../errors/medicoErrors.js';
import { ErrorUsuarioNoEncontrado } from '../errors/usuarioErrors.js';

describe('MedicoService (unitario)', () => {
    let medicoRepository;
    let usuarioRepository;
    let especialidadService;
    let sedeService;
    let practicaService;
    let service;

    beforeEach(() => {
        medicoRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorMatricula: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };
        usuarioRepository = { buscarPorId: jest.fn() };
        especialidadService = { obtenerEspecialidadPorId: jest.fn() };
        sedeService = { obtenerSedePorId: jest.fn() };
        practicaService = { obtenerPracticaPorId: jest.fn() };

        service = new MedicoService({
            medicoRepository,
            usuarioRepository,
            especialidadService,
            sedeService,
            practicaService
        });
    });

    test('crea médico con dependencias', async () => {
        const payload = {
            usuario: 'user-1',
            matricula: '99999',
            nombre: 'Dr Unit',
            especialidades: ['esp-1'],
            practicas: ['pra-1'],
            sedes: ['sede-1']
        };

        usuarioRepository.buscarPorId.mockResolvedValue({ id: 'user-1' });
        medicoRepository.buscarPorMatricula.mockResolvedValue(null);
        especialidadService.obtenerEspecialidadPorId.mockResolvedValue({ id: 'esp-1', nombre: 'Clínica' });
        practicaService.obtenerPracticaPorId.mockResolvedValue({ id: 'pra-1', nombre: 'Control' });
        sedeService.obtenerSedePorId.mockResolvedValue({ id: 'sede-1', nombre: 'Central' });
        medicoRepository.crear.mockResolvedValue({ id: 'med-1', ...payload });

        const resultado = await service.crearMedico(payload);

        expect(medicoRepository.crear).toHaveBeenCalled();
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si falta el usuario', async () => {
        await expect(service.crearMedico({ matricula: '99999', nombre: 'Dr Unit' }))
            .rejects.toThrow(ErrorMedicoCamposFaltantes);
    });

    test('rechaza creación si el usuario no existe en la BD', async () => {
        usuarioRepository.buscarPorId.mockResolvedValue(null);

        await expect(service.crearMedico({ usuario: 'inexistente', matricula: '99999', nombre: 'Dr Unit' }))
            .rejects.toThrow(ErrorUsuarioNoEncontrado);
        expect(medicoRepository.crear).not.toHaveBeenCalled();
    });

    test('validarNombre rechaza nombres inválidos', async () => {
        expect(() => service.validarNombre('Dr. 123')).toThrow(ErrorNombreInvalido);
    });

    test('validarMatricula rechaza matrículas inválidas', async () => {
        expect(() => service.validarMatricula('AB12')).toThrow(ErrorMatriculaInvalida);
    });
});

describe('MedicoService (simulado)', () => {
    let repo;
    let service;
    let usuarioRepository;
    let especialidadService;
    let sedeService;
    let practicaService;

    beforeEach(() => {
        repo = {
            obtenerTodos: jest.fn().mockResolvedValue([
                { _id: '1', nombre: 'Dr. House', matricula: '12345' },
                { _id: '2', nombre: 'Dra. Gray', matricula: '12346' }
            ]),
            buscarPorId: jest.fn().mockImplementation(async (id) => {
                if (id === '1' || id === '507f1f77bcf86cd799999001') return { _id: '1', nombre: 'Dr. House', matricula: '12345' };
                return null;
            }),
            buscarPorMatricula: jest.fn().mockImplementation(async (m) => {
                if (m === '12345') return { _id: '1', nombre: 'Dr. House', matricula: '12345' };
                if (m === '12346') return { _id: '2', nombre: 'Dra. Gray', matricula: '12346' };
                return null;
            }),
            crear: jest.fn().mockImplementation(async (payload) => ({ _id: 'new', ...payload })),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };

        usuarioRepository = { buscarPorId: jest.fn().mockResolvedValue({ id: 'u1' }) };
        especialidadService = { obtenerEspecialidadPorId: jest.fn() };
        sedeService = { obtenerSedePorId: jest.fn() };
        practicaService = { obtenerPracticaPorId: jest.fn() };

        service = new MedicoService({
            medicoRepository: repo,
            usuarioRepository,
            especialidadService,
            sedeService,
            practicaService
        });
    });

    test('obtiene todos los médicos', async () => {
        const medicos = await service.obtenerMedicos();
        expect(Array.isArray(medicos)).toBe(true);
        expect(medicos.length).toBe(2);
        expect(medicos.some(m => m.nombre === 'Dr. House')).toBe(true);
        expect(medicos.some(m => m.nombre === 'Dra. Gray')).toBe(true);
    });

    test('obtiene médico por ID', async () => {
        const medico = await service.obtenerMedicoPorId('1');
        expect(medico).toBeDefined();
        expect(medico.nombre).toBe('Dr. House');
        expect(medico.matricula).toBe('12345');
    });

    test('rechaza obtenerMedicoPorId si no existe', async () => {
        await expect(service.obtenerMedicoPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorMedicoNoEncontrado);
    });

    test('rechaza creación si faltan campos', async () => {
        await expect(service.crearMedico({})).rejects.toThrow(ErrorMedicoCamposFaltantes);
        await expect(service.crearMedico({ matricula: '99999' })).rejects.toThrow(ErrorMedicoCamposFaltantes);
        await expect(service.crearMedico({ nombre: 'Dr. Test' })).rejects.toThrow(ErrorMedicoCamposFaltantes);
    });

    test('rechaza creación si la matrícula ya existe', async () => {
        const payload = { matricula: '12345', nombre: 'Dr Otro', usuario: '507f1f77bcf86cd799999001' };
        await expect(service.crearMedico(payload)).rejects.toThrow(ErrorMedicoYaExiste);
    });

    test('rechaza creación por nombre inválido', async () => {
        const payload = { matricula: '99998', nombre: 'Dr. Test123', usuario: '507f1f77bcf86cd799999001' };
        expect(() => service.crearMedico(payload)).toThrow(ErrorNombreInvalido);
    });

    test('rechaza creación por matrícula inválida', async () => {
        const payload = { matricula: 'MN12A', nombre: 'Dr Valido', usuario: '507f1f77bcf86cd799999001' };
        expect(() => service.crearMedico(payload)).toThrow(ErrorMatriculaInvalida);
    });
});
