import TurnoService from '../service/turnoService.js';
import TurnoRepository from '../repositories/turnoRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import PacienteRepository from '../repositories/pacienteRepository.js';
import SedeRepository from '../repositories/sedeRepository.js';
import EspecialidadRepository from '../repositories/especialidadRepository.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import {
    ErrorTurnoCamposFaltantes,
    ErrorTurnoCancelacionInvalida,
    ErrorReservaSlotNoDisponible
} from '../errors/turnoErrors.js';

describe('TurnoService (integración con DB)', () => {
    let turnoService;
    let turnoRepo;
    let medicoRepo;
    let pacienteRepo;
    let sedeRepo;
    let especialidadRepo;

    let mesiId, medicoHouseId, especialidadCardioId, sedeCentroId;
    let usuarioMesiId;

    beforeAll(async () => {
        turnoRepo = new TurnoRepository();
        medicoRepo = new MedicoRepository();
        pacienteRepo = new PacienteRepository();
        sedeRepo = new SedeRepository();
        especialidadRepo = new EspecialidadRepository();

        turnoService = new TurnoService({
            turnoRepository: turnoRepo,
            medicoService: { obtenerMedicoPorId: (id) => medicoRepo.buscarPorId(id) },
            pacienteService: { obtenerPacientePorId: (id) => pacienteRepo.buscarPorId(id) },
            sedeService: { obtenerSedePorId: (id) => sedeRepo.buscarPorId(id) },
            especialidadService: { obtenerEspecialidadPorId: (id) => especialidadRepo.buscarPorId(id) }
        });

        const mesi = await pacienteRepo.obtenerTodos().then(p => p.find(pac => pac.nombre === 'Leo Messi'));
        const medicoHouse = await medicoRepo.obtenerTodos().then(m => m.find(med => med.nombre === 'Dr. House'));
        const cardio = await especialidadRepo.obtenerTodos().then(e => e.find(esp => esp.nombre === 'Cardiologia'));
        const sedeCentro = await sedeRepo.obtenerTodos().then(s => s.find(sed => sed.nombre === 'Sede Centro'));

        mesiId = mesi?._id?.toString();
        medicoHouseId = medicoHouse?._id?.toString();
        especialidadCardioId = cardio?._id?.toString();
        sedeCentroId = sedeCentro?._id?.toString();
        usuarioMesiId = mesi?.usuario?._id?.toString() ?? mesi?.usuario?.toString();
    });

    beforeEach(async () => {
        // Limpiar turnos de prueba
        const turnos = await TurnoModel.find({});
        const turnosABorrar = turnos.filter(t => {
            const pacId = t.paciente?.id ?? t.paciente;
            return String(pacId) !== String(mesiId);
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
            fechaHasta
        });

        return resultados;
    }

    test('obtiene todos los turnos', async () => {
        const turnos = await turnoService.obtenerTurnos();

        expect(Array.isArray(turnos)).toBe(true);
    });

    test('obtiene turno por ID correctamente', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) {
            console.warn('Datos insuficientes');
            return;
        }

        const slots = await obtenerSlotsDisponiblesCardio();
        if (slots.length === 0) return;

        const turnoCreado = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slots[0].fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        const turnoObtenido = await turnoService.obtenerTurnoPorId(turnoCreado._id.toString());

        expect(turnoObtenido).toBeDefined();
        expect(turnoObtenido._id.toString()).toBe(turnoCreado._id.toString());
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(turnoService.crearTurno({})).rejects.toThrow(ErrorTurnoCamposFaltantes);
        await expect(turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId
        })).rejects.toThrow(ErrorTurnoCamposFaltantes);
    });

    test('rechaza creación si no especifica especialidad ni práctica', async () => {
        if (!mesiId || !medicoHouseId || !sedeCentroId) return;

        const slots = await obtenerSlotsDisponiblesCardio();
        if (slots.length === 0) return;

        await expect(turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slots[0].fechaHora,
            sedeId: sedeCentroId
        })).rejects.toThrow();
    });

    test('crea turno en slot disponible', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) return;

        const slots = await obtenerSlotsDisponiblesCardio();
        expect(slots.length).toBeGreaterThan(0);

        const turno = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slots[0].fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        expect(turno).toBeDefined();
        expect(turno.estado).toBe(EstadoTurno.RESERVADO);
    });

    test('rechaza creación en slot no disponible', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) return;

        const slots = await obtenerSlotsDisponiblesCardio();
        if (slots.length === 0) return;

        // Crear primer turno
        const slot = slots[0].fechaHora;
        await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        // Intentar crear en el mismo slot
        await expect(turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slot,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        })).rejects.toThrow(ErrorReservaSlotNoDisponible);
    });

    test('cancela turno con más de 1 hora de anticipación', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) return;

        const slots = await obtenerSlotsDisponiblesCardio();
        if (slots.length === 0) return;

        const turno = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slots[0].fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        const turnoCancelado = await turnoService.cancelarTurnoPorId(turno._id.toString(), {
            usuarioId: usuarioMesiId,
            motivo: 'Test'
        });

        expect(turnoCancelado).toBeDefined();
        expect(turnoCancelado.estado).toBe(EstadoTurno.CANCELADO);
    });

    test('rechaza cancelación sin 1 hora de anticipación', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId || !usuarioMesiId) return;

        const slots = await obtenerSlotsDisponiblesCardio();
        if (slots.length === 0) return;

        const turno = await turnoService.crearTurno({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            fechaHora: slots[0].fechaHora,
            sedeId: sedeCentroId,
            especialidadId: especialidadCardioId
        });

        // Modificar a turno próximo
        const pronto = new Date();
        pronto.setMinutes(pronto.getMinutes() + 30);

        await TurnoModel.updateOne(
            { _id: turno._id },
            { $set: { fechaHora: pronto } }
        );

        await expect(turnoService.cancelarTurnoPorId(turno._id.toString(), {
            usuarioId: usuarioMesiId,
            motivo: 'Test'
        })).rejects.toThrow(ErrorTurnoCancelacionInvalida);
    });

    test('busca turnos disponibles con filtros', async () => {
        if (!mesiId || !medicoHouseId || !especialidadCardioId || !sedeCentroId) return;

        const fechaDesde = new Date();
        fechaDesde.setDate(fechaDesde.getDate() + 2);

        const fechaHasta = new Date(fechaDesde);
        fechaHasta.setDate(fechaHasta.getDate() + 7);

        const resultado = await turnoService.buscarTurnosDisponibles({
            pacienteId: mesiId,
            medicoId: medicoHouseId,
            especialidadId: especialidadCardioId,
            sedeId: sedeCentroId,
            fechaDesde,
            fechaHasta
        });

        expect(resultado).toBeDefined();
        expect(Array.isArray(resultado.resultados)).toBe(true);
    });
        test('obtiene turnos por usuario y estado', async () => {
        if (!usuarioMesiId) return;

        const turnosFuturos = await turnoService.obtenerTurnosPorUsuarioYEstado('paciente', usuarioMesiId, 'futuros');

        expect(Array.isArray(turnosFuturos)).toBe(true);
    });

});