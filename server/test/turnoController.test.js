import { jest } from '@jest/globals';
import request from 'supertest';
import app from '../app.js';
import { turnoService } from '../service/index.js';
import { turnoController } from '../controller/index.js';
import jwt from 'jsonwebtoken';
import TurnoService from '../service/turnoService.js';
import Medico from '../domain/models/Medico.js';
import Especialidad from '../domain/models/Especialidad.js';
import Sede from '../domain/models/Sede.js';
import Paciente from '../domain/models/Paciente.js';
import Plan from '../domain/models/Plan.js';
import CoberturaEspecialidad from '../domain/models/CoberturaEspecialidad.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { DiaSemana, NivelCobertura, EstadoTurno } from '../domain/enums/Enums.js';
describe('Turno Controller - Obtener turno', () => {

    beforeAll(() => {
        process.env.JWT_SECRET = 'test_secret';
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('Debe obtener un turno por ID exitosamente', async () => {
        const mockTurno = {
            id: 'turno123',
            fechaHora: new Date('2026-06-15T10:00:00.000Z'),
            estado: 'RESERVADO',
            medico: { id: 'm1', nombre: 'Ana', apellido: 'Garcia' },
            paciente: { id: 'p1', nombre: 'Juan', apellido: 'Perez' },
            practica: { id: 'pr1', nombre: 'Consulta' },
            especialidad: { id: 'e1', nombre: 'Cardiologia' },
            sede: { id: 's1', nombre: 'Sede Central' },
            historialEstados: [],
            costo: 1500
        };

        jest.spyOn(turnoService, 'obtenerTurnoPorId').mockResolvedValue(mockTurno);

        const token = jwt.sign({ id: 'u1', rol: 'paciente' }, process.env.JWT_SECRET);

        const response = await request(app)
            .get('/turnos/turno123')
            .set('Authorization', `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe('turno123');
        expect(response.body.estado).toBe('RESERVADO');
        expect(turnoService.obtenerTurnoPorId).toHaveBeenCalledWith('turno123', expect.any(Object));
    });

    it('Debe devolver 401 si no se envía un token', async () => {
        const response = await request(app)
            .get('/turnos/turno123');

        expect(response.status).toBe(401);
        expect(response.body.message).toMatch(/token/i);
    });

    it('Debe crear un turno exitosamente (rol paciente)', async () => {
        const nuevoTurnoData = { 
            fechaHora: new Date('2026-06-16T10:00:00.000Z'), 
            medicoId: 'm1', 
            pacienteId: 'p1' 
        };
        const mockTurnoCreado = {
            id: 'turno456',
            ...nuevoTurnoData,
            estado: 'RESERVADO',
            historialEstados: []
        };

        jest.spyOn(turnoService, 'crearTurno').mockResolvedValue(mockTurnoCreado);

        const token = jwt.sign({ id: 'u1', rol: 'paciente' }, process.env.JWT_SECRET);

        const response = await request(app)
            .post('/turnos')
            .set('Authorization', `Bearer ${token}`)
            .send(nuevoTurnoData);

        expect(response.status).toBe(201);
        expect(response.body.data.id).toBe('turno456');
        expect(turnoService.crearTurno).toHaveBeenCalled();
    });
});

describe('Turno Controller - Crear turno', () => {
    let originalTurnoService;

    beforeAll(() => {
        process.env.JWT_SECRET = 'test_secret';
        originalTurnoService = turnoController.turnoService;
    });

    afterAll(() => {
        turnoController.turnoService = originalTurnoService;
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('Debe crear un turno pasando por la lógica del dominio del servicio real', async () => {
        // Obtenemos una fecha de mañana a las 09:00 am en UTC exacto para alinear con la DisponibilidadHoraria ('09:00')
        const manana = new Date();
        manana.setDate(manana.getDate() + 1);
        const year = manana.getUTCFullYear();
        const month = String(manana.getUTCMonth() + 1).padStart(2, '0');
        const day = String(manana.getUTCDate()).padStart(2, '0');
        const fechaHoraIso = `${year}-${month}-${day}T09:00:00.000Z`;
        
        const fechaUtc = new Date(fechaHoraIso);
        const dias = [
            DiaSemana.DOMINGO, DiaSemana.LUNES, DiaSemana.MARTES, 
            DiaSemana.MIERCOLES, DiaSemana.JUEVES, DiaSemana.VIERNES, DiaSemana.SABADO
        ];
        const diaSemana = dias[fechaUtc.getUTCDay()];

        const esp = new Especialidad('Clínica', 30, 5000);
        const sede = new Sede('Central', 'Calle 1');
        const medico = new Medico(null, 'M1', 'Dr. A', [esp], [], [sede],
            [new DisponibilidadHoraria(diaSemana, '09:00', '10:00', sede, esp, null)]);
        const plan = new Plan('Plus', [new CoberturaEspecialidad(esp, NivelCobertura.PARCIAL, 60)], []);
        const paciente = new Paciente(null, 'Juan', '111', new Date('1990-01-01'), null, plan);

        const mockTurnoRepo = {
            obtenerTodos: jest.fn().mockResolvedValue([]),
            crear: jest.fn().mockImplementation(async (turno) => ({ 
                id: 'nuevo-turno',
                fechaHora: turno.fechaHora,
                estado: turno.estado,
                medico: turno.medico,
                paciente: turno.paciente,
                especialidad: turno.especialidad,
                practica: turno.practica,
                sede: turno.sede,
                costo: turno.costo,
                historialEstados: turno.historialEstados || []
            }))
        };

        const customTurnoService = new TurnoService({
            turnoRepository: mockTurnoRepo,
            medicoService: { obtenerMedicoPorId: jest.fn().mockResolvedValue(medico) },
            sedeService: { obtenerSedePorId: jest.fn().mockResolvedValue(sede) },
            pacienteService: { obtenerPacientePorId: jest.fn().mockResolvedValue(paciente) },
            practicaService: { obtenerPracticaPorId: jest.fn().mockResolvedValue(null) },
            especialidadService: { obtenerEspecialidadPorId: jest.fn().mockResolvedValue(esp) },
            notificacionesManager: { notificarReservaTurno: jest.fn() }
        });

        turnoController.turnoService = customTurnoService;

        const token = jwt.sign({ id: paciente.id, rol: 'paciente' }, process.env.JWT_SECRET);
        const requestData = {
            pacienteId: paciente.id,
            medicoId: medico.id,
            fechaHora: fechaHoraIso,
            especialidadId: esp.id,
            sedeId: sede.id
        };

        const response = await request(app)
            .post('/turnos')
            .set('Authorization', `Bearer ${token}`)
            .send(requestData);

        expect(response.status).toBe(201);
        expect(response.body.data.id).toBe('nuevo-turno');
        expect(response.body.data.costo).toBe(2000);
        expect(mockTurnoRepo.crear).toHaveBeenCalled();
    });
});
