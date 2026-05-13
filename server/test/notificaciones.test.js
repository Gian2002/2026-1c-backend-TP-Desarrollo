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

	test('recordatorio de turno del día anterior se crea al confirmar el turno', async () => {
		const turnoDoc = await TurnoModel.findOne({
			estado: EstadoTurno.RESERVADO
		}).sort({ fechaHora: 1 }).exec();

		if (!turnoDoc) throw new Error('No hay turnos reservados para mañana en la DB. Ejecutá `npm run seed`');

		const turno = turnoDoc;
		const originalEstado = turno.estado;

		// Confirmar turno → debe generarse la notificación de recordatorio
		await TurnoService.instance().actualizarTurnoPorId(turno._id ?? turno.id, { estado: EstadoTurno.CONFIRMADO });
		await new Promise(r => setTimeout(r, 200));

		const pacienteDoc = await PacienteModel.findById(turno.paciente).exec();
		const usuarioId = pacienteDoc?.usuario ?? destinatario._id;
		const nuevas = await repo.obtenerNuevasPorUsuarioId(usuarioId);
		expect(Array.isArray(nuevas)).toBe(true);
		expect(nuevas.some(n => /Recordatorio: Mañana tienes turno/.test(n.mensaje) || /Recordatorio: tienes un turno mañana/.test(n.mensaje))).toBe(true);

		// cleanup: eliminar notificaciones creadas y restaurar el estado del turno
		const turnoId = turno._id ?? turno.id;
		const creadas = nuevas.filter(n => String(n.turno) === String(turnoId));
		await Promise.all(creadas.map(n => repo.eliminarPorId(n._id ?? n.id)));
		await TurnoModel.findByIdAndUpdate(turnoId, { estado: originalEstado }).exec();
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
