import { jest } from '@jest/globals';
import NotificacionRepository from '../repositories/notificacionesRepository.js';
import { NotificacionModel } from '../domain/schemas/NotificacionSchema.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';
import TurnoService from '../service/turnoService.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { EstadoTurno } from '../domain/enums/Enums.js';

describe('Notificaciones (unitario)', () => {
	let repo;
	let createSpy;

	beforeEach(() => {
		repo = NotificacionRepository.instance();
		createSpy = undefined;
	});

	afterEach(() => {
		createSpy?.mockRestore?.();
	});

	test('crear llena valores por defecto', async () => {
		createSpy = jest.spyOn(NotificacionModel, 'create').mockResolvedValue({ id: 'notif-1' });

		await repo.crear({
			destinatario: { id: 'u-1' },
			mensaje: 'Hola'
		});

		expect(createSpy).toHaveBeenCalledWith(expect.objectContaining({
			destinatario: 'u-1',
			remitente: null,
			mensaje: 'Hola',
			leida: false,
			fechaHoraLeida: null,
			diaVisible: null,
			turno: null
		}));
	});

	test('obtenerPorUsuarioId con id inválido devuelve vacío', async () => {
		await expect(repo.obtenerPorUsuarioId('no-es-id')).resolves.toEqual([]);
	});

	test('buscarPorTurnoId con id inválido devuelve vacío', async () => {
		await expect(repo.buscarPorTurnoId('no-es-id')).resolves.toEqual([]);
	});
});

describe('Notificaciones (integración con DB)', () => {
	let repo;
	let destinatario;
	let remitente;
	let notifNueva;
	let notifLeida;

	beforeAll(async () => {
		repo = NotificacionRepository.instance();

		// Buscar usuarios creados por el seed
		destinatario = await UsuarioModel.findOne({ nombreUsuario: 'user12345' }).exec();
		remitente = await UsuarioModel.findOne({ nombreUsuario: 'dhouse' }).exec();

		if (!destinatario) throw new Error('Usuario destinatario no encontrado en la DB. Ejecutá `npm run seed`');

		// Crear notificaciones de prueba
		notifNueva = await repo.crear({
			destinatario: destinatario._id,
			remitente: remitente?._id ?? null,
			mensaje: 'Prueba notificacion nueva',
			leida: false
		});

		notifLeida = await repo.crear({
			destinatario: destinatario._id,
			remitente: remitente?._id ?? null,
			mensaje: 'Prueba notificacion leida',
			leida: true,
			fechaHoraLeida: new Date()
		});
	});

	afterAll(async () => {
		// Limpiar notificaciones creadas
		try {
			if (notifNueva && notifNueva._id) await repo.eliminarPorId(notifNueva._id);
			if (notifLeida && notifLeida._id) await repo.eliminarPorId(notifLeida._id);
		} catch (err) {
			// ignore
		}
	});

	test('recordatorio de turno del día anterior se crea al aceptar el turno (paciente y médico)', async () => {
		const turnoDoc = await TurnoModel.findOne({
			estado: EstadoTurno.RESERVADO
		}).sort({ fechaHora: 1 }).populate({ path: 'medico', populate: 'usuario' }).exec();

		if (!turnoDoc) throw new Error('No hay turnos reservados para mañana en la DB. Ejecutá `npm run seed`');

		const turno = turnoDoc;
		const originalEstado = turno.estado;
		const turnoId = turno._id ?? turno.id;
		const medicoUsuarioId = turno.medico?.usuario?._id ?? turno.medico?.usuario;

		const pacienteDoc = await PacienteModel.findById(turno.paciente).exec();
		const pacienteUsuarioId = pacienteDoc?.usuario ?? destinatario._id;

		// Notificaciones previas del turno (para detectar las recién creadas)
		const previas = await repo.buscarPorTurnoId(turnoId);
		const idsPrevias = new Set(previas.map(n => String(n._id ?? n.id)));

		// Aceptar turno → debe generarse el recordatorio para paciente y médico
		await TurnoService.instance().aceptarTurnoPorId(turnoId, { usuarioId: String(medicoUsuarioId) });
		await new Promise(r => setTimeout(r, 300));

		const todas = await repo.buscarPorTurnoId(turnoId);
		const recordatorioRegex = /Recordatorio: Mañana tienes turno|Recordatorio: tienes un turno mañana/;
		const nuevas = todas.filter(n => !idsPrevias.has(String(n._id ?? n.id)));

		const destinatarioId = n => String(n.destinatario?._id ?? n.destinatario?.id ?? n.destinatario);

		const recordatorioPaciente = nuevas.find(n => recordatorioRegex.test(n.mensaje) && destinatarioId(n) === String(pacienteUsuarioId));
		const recordatorioMedico = nuevas.find(n => recordatorioRegex.test(n.mensaje) && destinatarioId(n) === String(medicoUsuarioId));

		expect(recordatorioPaciente).toBeDefined();
		expect(recordatorioMedico).toBeDefined();

		// cleanup: eliminar notificaciones creadas y restaurar el estado del turno
		await Promise.all(nuevas.map(n => repo.eliminarPorId(n._id ?? n.id)));
		await TurnoModel.findByIdAndUpdate(turnoId, { estado: originalEstado, historialEstados: [] }).exec();
	});

	test('obtener notificaciones por usuario', async () => {
		const lista = await repo.obtenerPorUsuarioId(destinatario._id);
		expect(Array.isArray(lista)).toBe(true);
		expect(lista.some(n => n.mensaje === 'Prueba notificacion nueva')).toBe(true);
		expect(lista.some(n => n.mensaje === 'Prueba notificacion leida')).toBe(true);
	});

	test('obtener nuevas por usuario (solo no leídas)', async () => {
		const nuevas = await repo.obtenerNuevasPorUsuarioId(destinatario._id);
		expect(Array.isArray(nuevas)).toBe(true);
		expect(nuevas.some(n => n.mensaje === 'Prueba notificacion nueva')).toBe(true);
		expect(nuevas.some(n => n.mensaje === 'Prueba notificacion leida')).toBe(false);
	});

	test('marcar notificación como leída', async () => {
		const marcado = await repo.marcarComoLeida(destinatario._id, notifNueva._id);
		expect(marcado).toBeDefined();
		expect(marcado.leida).toBe(true);
		expect(marcado.fechaHoraLeida).toBeDefined();

		// volver a crear para mantener estado original para otros tests
		await repo.eliminarPorId(notifNueva._id);
		notifNueva = await repo.crear({
			destinatario: destinatario._id,
			remitente: remitente?._id ?? null,
			mensaje: 'Prueba notificacion nueva',
			leida: false
		});
	});

	test('eliminar notificación por id', async () => {
		const eliminada = await repo.eliminarPorId(notifLeida._id);
		expect(eliminada).toBeDefined();
		// eliminar por segunda vez debe devolver null
		const segunda = await repo.eliminarPorId(notifLeida._id);
		expect(segunda).toBeNull();
		// recrear para cleanup en afterAll (si fue eliminado, recrear)
		notifLeida = await repo.crear({
			destinatario: destinatario._id,
			remitente: remitente?._id ?? null,
			mensaje: 'Prueba notificacion leida',
			leida: true,
			fechaHoraLeida: new Date()
		});
	});
});
