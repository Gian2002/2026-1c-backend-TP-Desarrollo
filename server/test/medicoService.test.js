import { jest } from '@jest/globals';
import MedicoService from '../service/medicoService.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadService from '../service/especialidadService.js';
import SedeService from '../service/sedeService.js';
import PracticaService from '../service/practicaService.js';
import { ErrorMedicoCamposFaltantes, ErrorMedicoYaExiste, ErrorMedicoNoEncontrado, ErrorMatriculaInvalida, ErrorNombreInvalido } from '../errors/medicoErrors.js';

describe('MedicoService (unitario)', () => {
    let medicoRepository;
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
        especialidadService = { obtenerEspecialidadPorId: jest.fn() };
        sedeService = { obtenerSedePorId: jest.fn() };
        practicaService = { obtenerPracticaPorId: jest.fn() };

        service = new MedicoService({
            medicoRepository,
            especialidadService,
            sedeService,
            practicaService
        });
    });

    test('crea médico con dependencias mockeadas', async () => {
        const payload = {
            matricula: '99999',
            nombre: 'Dr Unit',
            especialidades: ['esp-1'],
            practicas: ['pra-1'],
            sedes: ['sede-1']
        };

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

    test('validarNombre rechaza nombres inválidos', async () => {
        expect(() => service.validarNombre('Dr. 123')).toThrow(ErrorNombreInvalido);
    });

    test('validarMatricula rechaza matrículas inválidas', async () => {
        expect(() => service.validarMatricula('AB12')).toThrow(ErrorMatriculaInvalida);
    });
});

describe('MedicoService (integración con datos de seed)', () => {
    let repo;
    let service;
    let houseId, grayId;

    beforeAll(async () => {
        repo = new MedicoRepository();
        service = new MedicoService({
            medicoRepository: repo,
            especialidadService: EspecialidadService.instance(),
            sedeService: SedeService.instance(),
            practicaService: PracticaService.instance()
        });
        
        // Obtener IDs de médicos que existen después del seed
        const house = await repo.buscarPorMatricula('12345');
        const gray = await repo.buscarPorMatricula('12346');
        
        houseId = house?._id.toString();
        grayId = gray?._id.toString();
    });

    beforeEach(() => {
        repo = new MedicoRepository();
        service = new MedicoService({
            medicoRepository: repo,
            especialidadService: EspecialidadService.instance(),
            sedeService: SedeService.instance(),
            practicaService: PracticaService.instance()
        });
    });

    test('obtiene todos los médicos', async () => {
        const medicos = await service.obtenerMedicos();
        
        expect(Array.isArray(medicos)).toBe(true);
        expect(medicos.length).toBeGreaterThanOrEqual(2); // Al menos Dr. House y Dra. Gray
        expect(medicos.some(m => m.nombre === 'Dr. House')).toBe(true);
        expect(medicos.some(m => m.nombre === 'Dra. Gray')).toBe(true);
    });

    test('obtiene médico por ID', async () => {
        const medico = await service.obtenerMedicoPorId(houseId);
        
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
        // Dr. House ya existe con matrícula '12345'
        const payload = { 
            matricula: '12345', 
            nombre: 'Dr Otro',
            usuario: '507f1f77bcf86cd799999001'
        };
        
        await expect(service.crearMedico(payload)).rejects.toThrow(ErrorMedicoYaExiste);
    });

    test('rechaza creación si el nombre es inválido', async () => {
        // Nombre con números (inválido)
        const payload = { 
            matricula: '99998', 
            nombre: 'Dr. Test123',
            usuario: '507f1f77bcf86cd799999001'
        };
        
        expect(() => service.crearMedico(payload)).toThrow(ErrorNombreInvalido);
    });

    test('rechaza creación si la matrícula es inválida', async () => {
        // Matrícula con letras (debe ser solo números)
        const payload = { 
            matricula: 'MN12A', 
            nombre: 'Dr Valido',
            usuario: '507f1f77bcf86cd799999001'
        };
        
        expect(() => service.crearMedico(payload)).toThrow(ErrorMatriculaInvalida);
    });
});
