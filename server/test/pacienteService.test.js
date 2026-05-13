import { jest } from '@jest/globals';
import PacienteService from '../service/pacienteService.js';
import TurnoService from '../service/turnoService.js';
import PacienteRepository from '../repositories/pacienteRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import SedeRepository from '../repositories/sedeRepository.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import {
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste,
    ErrorPacienteNoEncontrado
} from '../errors/pacienteErrors.js';
import {
    ErrorTurnoCancelacionInvalida,
    ErrorReservaSlotNoDisponible
} from '../errors/turnoErrors.js';

const generarDniValido = () => String(10000000 + Math.floor(Math.random() * 90000000));

describe('PacienteService (unitario)', () => {
    let pacienteRepository;
    let obraSocialRepository;
    let planRepository;
    let service;

    beforeEach(() => {
        pacienteRepository = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorDni: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };
        obraSocialRepository = { buscarPorId: jest.fn() };
        planRepository = { buscarPorId: jest.fn() };

        service = new PacienteService({
            pacienteRepository,
            obraSocialRepository,
            planRepository
        });
    });

    test('crea paciente con repositorios mockeados', async () => {
        const payload = {
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01T00:00:00.000Z',
            obraSocialId: 'os-1',
            planId: 'plan-1'
        };

        pacienteRepository.buscarPorDni.mockResolvedValue(null);
        obraSocialRepository.buscarPorId.mockResolvedValue({ id: 'os-1', nombre: 'OS Unit' });
        planRepository.buscarPorId.mockResolvedValue({ id: 'plan-1', nombre: 'Plan Unit' });
        pacienteRepository.crear.mockResolvedValue({ id: 'pac-1', ...payload });

        const resultado = await service.crearPaciente(payload);

        expect(pacienteRepository.crear).toHaveBeenCalled();
        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(service.crearPaciente({})).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si el DNI ya existe', async () => {
        pacienteRepository.buscarPorDni.mockResolvedValue({ id: 'pac-existente', dni: '40111222' });

        await expect(service.crearPaciente({
            nombre: 'Paciente Unit',
            dni: '40111222',
            fechaNacimiento: '1990-01-01T00:00:00.000Z'
        })).rejects.toThrow(ErrorPacienteYaExiste);
    });
});

describe('PacienteService (integración con DB)', () => {
    let pacienteService;
    let turnoService;
    let pacienteRepo;
    let medicoRepo;
    let especialidadRepo;
    let sedeRepo;

    let mesiId, medicoHouseId, especialidadCardioId, sedeCentroId;
    let usuarioMesiId;

    beforeAll(async () => {
        pacienteRepo = new PacienteRepository();
        medicoRepo = new MedicoRepository();
        especialidadRepo = new EspecialidadRepository();
        sedeRepo = new SedeRepository();

        pacienteService = new PacienteService({ pacienteRepository: pacienteRepo });
        turnoService = new TurnoService();

        // Obtener datos del seed
        const mesi = await pacienteRepo.obtenerTodos().then(p => p.find(pac => pac.nombre === 'Leo Messi'));
        const medicoHouse = await medicoRepo.obtenerTodos().then(m => m.find(med => med.nombre === 'Dr. House'));
        const cardio = await especialidadRepo.obtenerTodos().then(e => e.find(esp => esp.nombre === 'Cardiologia'));
        const sedeCentro = await sedeRepo.obtenerTodos().then(s => s.find(sed => sed.nombre === 'Sede Centro'));

        mesiId = mesi?._id?.toString();
        medicoHouseId = medicoHouse?._id?.toString();
        especialidadCardioId = cardio?._id?.toString();
        sedeCentroId = sedeCentro?._id?.toString();

        usuarioMesiId = mesi?.usuario?._id?.toString() ?? mesi?.usuario?.toString();
        usuarioHouseId = medicoHouse?.usuario?._id?.toString() ?? medicoHouse?.usuario?.toString();
    });

    beforeEach(async () => {
        pacienteRepo = new PacienteRepository();
        medicoRepo = new MedicoRepository();
        especialidadRepo = new EspecialidadRepository();
        sedeRepo = new SedeRepository();

        pacienteService = new PacienteService({ pacienteRepository: pacienteRepo });
        turnoService = new TurnoService();

        // Limpiar turnos de pacientes de prueba (no del seed)
        // para evitar acumulación entre tests
        const turnos = await TurnoModel.find({});
        const turnosABorrar = turnos.filter(t => {
            const pacId = t.paciente?.id ?? t.paciente;
            return String(pacId) !== String(mesiId); // No borrar turnos de Leo Messi (seed)
        });
        if (turnosABorrar.length > 0) {
            await TurnoModel.deleteMany({ _id: { $in: turnosABorrar.map(t => t._id) } });
        }
    });

    async function obtenerSlotsDisponiblesCardio() {
        const fechaDesde = new Date();
        fechaDesde.setDate(fechaDesde.getDate() + 2);
        fechaDesde.setHours(0, 0, 0, 0);

        const fechaHasta = new Date(fechaDesde);
        fechaHasta.setDate(fechaHasta.getDate() + 30);

        const { resultados } = await turnoService.buscarTurnosDisponibles({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            especialidadId: especialidadCardioId,
            sedeId: sedeCentroId,
            fechaDesde,
            fechaHasta,
            ordenarPor: 'fecha',
            direccion: 'asc'
        });

        return resultados;
    }

    // ========================
    // PRUEBAS BÁSICAS
    // ========================

    test('obtiene todos los pacientes del seed', async () => {
        const pacientes = await pacienteService.obtenerPacientes();

        expect(pacientes).toBeDefined();
        expect(Array.isArray(pacientes)).toBe(true);
        expect(pacientes.length).toBeGreaterThanOrEqual(2);

        const nombres = pacientes.map(p => p.nombre);
        expect(nombres).toContain('Leo Messi');
        expect(nombres).toContain('Carolina Lorenzini');
    });

    test('obtiene paciente por ID correctamente', async () => {
        if (!mesiId) {
            console.warn('Leo Messi no encontrado en el seed');
            return;
        }

        const mesi = await pacienteService.obtenerPacientePorId(mesiId);

        expect(mesi).toBeDefined();
        expect(mesi.nombre).toBe('Leo Messi');
        expect(mesi.dni).toBe('35123456');
    });

    test('rechaza obtención si paciente no existe', async () => {
        await expect(pacienteService.obtenerPacientePorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('crea paciente con datos válidos', async () => {
        const payload = {
            nombre: 'Test Paciente',
            dni: generarDniValido(),
            fechaNacimiento: '1990-05-20T00:00:00.000Z'
        };

        const resultado = await pacienteService.crearPaciente(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(resultado.dni).toBe(payload.dni);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(pacienteService.crearPaciente({})).rejects.toThrow(ErrorPacienteCamposFaltantes);
        await expect(pacienteService.crearPaciente({ nombre: 'Test' })).rejects.toThrow(ErrorPacienteCamposFaltantes);
    });

    test('rechaza creación si DNI ya existe', async () => {
        const payload = {
            nombre: 'Otro Leo Messi',
            dni: '35123456', // DNI de Leo Messi ya existe
            fechaNacimiento: '2000-01-01T00:00:00.000Z'
        };

        await expect(pacienteService.crearPaciente(payload)).rejects.toThrow(ErrorPacienteYaExiste);
    });

    test('actualiza paciente por ID', async () => {
        const nuevoPaciente = await pacienteService.crearPaciente({
            nombre: 'Paciente Actualizable',
            dni: generarDniValido(),
            fechaNacimiento: '1985-03-15T00:00:00.000Z'
        });

        const actualizacion = { nombre: 'Paciente Actualizado' };
        const resultado = await pacienteService.actualizarPacientePorId(nuevoPaciente._id.toString(), actualizacion);

        expect(resultado.nombre).toBe('Paciente Actualizado');
    });

    test('rechaza actualización si paciente no existe', async () => {
        await expect(pacienteService.actualizarPacientePorId('507f1f77bcf86cd799999999', { nombre: 'Test' })).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    test('elimina paciente por ID', async () => {
        const nuevoPaciente = await pacienteService.crearPaciente({
            nombre: 'Paciente a Eliminar',
            dni: generarDniValido(),
            fechaNacimiento: '1992-07-22T00:00:00.000Z'
        });

        const idAEliminar = nuevoPaciente._id.toString();
        const resultado = await pacienteService.eliminarPacientePorId(idAEliminar);

        expect(resultado).toBeDefined();

        // Verificar que fue eliminado
        await expect(pacienteService.obtenerPacientePorId(idAEliminar)).rejects.toThrow(ErrorPacienteNoEncontrado);
    });

    // ========================
    // PRUEBAS ESPECÍFICAS DE REQUERIMIENTOS
    // ========================

    test('reserva un turno validando disponibilidad', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) {
            console.warn('No hay datos suficientes en el seed para probar reserva de turno');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const slot = slots[0];

        const turnoReservado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot.fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        expect(turnoReservado).toBeDefined();
        expect(turnoReservado.paciente._id.toString()).toBe(mesiId);
        expect(turnoReservado.medico._id.toString()).toBe(medicoHouseId);
        expect(turnoReservado.estado).toBe(EstadoTurno.RESERVADO);
    });

    test('rechaza reserva en slot no disponible', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) {
            console.warn('No hay datos suficientes en el seed para probar rechazo de reserva');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const slot = slots[0];

        await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot.fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        await expect(turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot.fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        })).rejects.toThrow(ErrorReservaSlotNoDisponible);
    });

    test('cancela un turno con al menos 1 hora de anticipación', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) {
            console.warn('No hay datos suficientes en el seed para probar cancelación');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const slot = slots[0];

        const turnoCreado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot.fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        // Cancelar con más de 1 hora de anticipación
        const turnoCancelado = await turnoService.cancelarTurnoPorId(turnoCreado._id.toString(), {
            usuarioId: usuarioMesiId,
            motivo: 'No puedo asistir'
        });

        expect(turnoCancelado).toBeDefined();
        expect(turnoCancelado.estado).toBe(EstadoTurno.CANCELADO);
    });

    test('rechaza cancelación si faltan menos de 1 hora', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) {
            console.warn('No hay datos suficientes en el seed para probar cancelación inválida');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const slot = slots[0];

        const turnoCreado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot.fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        // Modificar la fecha del turno en la BD para que sea muy próxima (30 minutos)
        const ahora = new Date();
        const pronto = new Date(ahora.getTime() + 30 * 60 * 1000);

        await TurnoModel.updateOne(
            { _id: turnoCreado._id },
            { $set: { fechaHora: pronto } }
        );

        // Intentar cancelar (debería fallar)
        await expect(turnoService.cancelarTurnoPorId(turnoCreado._id.toString(), {
            usuarioId: usuarioMesiId,
            motivo: 'Cancelación'
        })).rejects.toThrow(ErrorTurnoCancelacionInvalida);
    });

    test('consulta historial personal de turnos', async () => {
        if (!mesiId) {
            console.warn('No hay Leo Messi para consultar historial');
            return;
        }

        // Obtener turnos futuros del paciente
        const turnosFuturos = await turnoService.obtenerTurnosPorUsuarioYEstado('paciente', usuarioMesiId, 'futuros');

        expect(Array.isArray(turnosFuturos)).toBe(true);
    });

    test('consulta turnos cancelados del paciente', async () => {
        if (!usuarioMesiId) {
            console.warn('No hay usuario de Leo Messi para consultar cancelados');
            return;
        }

        const turnosCancelados = await turnoService.obtenerTurnosPorUsuarioYEstado('paciente', usuarioMesiId, 'cancelados');

        expect(Array.isArray(turnosCancelados)).toBe(true);
    });

    test('rechaza reprogramación a slot no disponible', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) {
            console.warn('No hay datos suficientes para probar rechazo de reprogramación');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const turnoOriginal = slots[0].fechaHora;

        const turnoCreado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: turnoOriginal,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        const domingoBad = new Date(turnoOriginal);
        domingoBad.setDate(domingoBad.getDate() + ((7 - domingoBad.getDay()) % 7 || 7));

        await expect(turnoService.reprogramarTurnoPorId(turnoCreado._id.toString(), {
            nuevaFechaHora: domingoBad,
            motivo: 'Cambio de horario',
            usuarioId: usuarioMesiId
        })).rejects.toThrow();
    });

    test('rechaza reprogramación sin al menos 1 hora de anticipación', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) {
            console.warn('No hay datos suficientes para probar rechazo por anticipación');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);
        const turnoOriginal = slots[0].fechaHora;

        const turnoCreado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: turnoOriginal,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        // Modificar fecha para que sea pronto (30 minutos en el futuro)
        const ahora = new Date();
        const pronto = new Date(ahora.getTime() + 30 * 60 * 1000);

        await TurnoModel.updateOne(
            { _id: turnoCreado._id },
            { $set: { fechaHora: pronto } }
        );

        // Intentar reprogramar (debería fallar por no tener 1 hora)
        const nuevoSlot = new Date(pronto.getTime() + 24 * 60 * 60 * 1000);
        await expect(turnoService.reprogramarTurnoPorId(turnoCreado._id.toString(), {
            nuevaFechaHora: nuevoSlot,
            motivo: 'Cambio',
            usuarioId: usuarioMesiId
        })).rejects.toThrow(ErrorTurnoCancelacionInvalida);
    });
});
