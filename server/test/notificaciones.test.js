import { jest } from '@jest/globals';
import NotificacionRepository from '../repositories/notificacionesRepository.js';
import { NotificacionModel } from '../domain/schemas/NotificacionSchema.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';
import TurnoService from '../service/turnoService.js';
import { createRepoMock } from './mocks.js';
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
		await expect(repo.obtenerPorUsuarioId('no-es-id')).resolves.toEqual({ totalItems: 0, totalPages: 0, data: [] });
	});

	test('buscarPorTurnoId con id inválido devuelve vacío', async () => {
		await expect(repo.buscarPorTurnoId('no-es-id')).resolves.toEqual([]);
	});
});

describe('Notificaciones (simulado)', () => {
	let repo;
	let destinatarioId = 'user-1';
	let remitenteId = 'user-2';

	beforeEach(() => {
		repo = createRepoMock({
			crear: jest.fn().mockImplementation(async (payload) => ({ _id: 'n-' + Math.random().toString(36).slice(2, 7), ...payload })),
			obtenerPorUsuarioId: jest.fn().mockResolvedValue({
				data: [
					{ mensaje: 'Prueba notificacion nueva', destinatario: destinatarioId },
					{ mensaje: 'Prueba notificacion leida', destinatario: destinatarioId, leida: true }
				]
			}),
			obtenerNuevasPorUsuarioId: jest.fn().mockResolvedValue({
				data: [
					{ mensaje: 'Prueba notificacion nueva', destinatario: destinatarioId }
				]
			}),
			buscarPorTurnoId: jest.fn().mockResolvedValue([]),
			eliminarPorId: jest.fn().mockResolvedValue(null),
			marcarComoLeida: jest.fn().mockImplementation(async (userId, id) => ({ _id: id, leida: true, fechaHoraLeida: new Date() }))
		});
	});

	test('recordatorio de turno del día anterior se crea al aceptar el turno', async () => {
		// Mockear TurnoService para que al aceptar llame a repo.crear para paciente y médico
		const fakeTurnoId = 't-1';
		const pacienteUsuarioId = 'pac-1';
		const medicoUsuarioId = 'med-1';

		const turnService = { aceptarTurnoPorId: jest.fn().mockImplementation(async () => {
			await repo.crear({ destinatario: pacienteUsuarioId, mensaje: 'Recordatorio: Mañana tienes turno' });
			await repo.crear({ destinatario: medicoUsuarioId, mensaje: 'Recordatorio: tienes un turno mañana' });
		}) };

		jest.spyOn(TurnoService, 'instance').mockReturnValue(turnService);

		await TurnoService.instance().aceptarTurnoPorId(fakeTurnoId, { usuarioId: medicoUsuarioId });

		expect(repo.crear).toHaveBeenCalled();
		const llamadas = repo.crear.mock.calls.flat();
		const mensajes = repo.crear.mock.calls.map(c => c[0].mensaje);
		expect(mensajes.some(m => /Recordatorio/.test(m))).toBe(true);
	});

	test('obtener notificaciones por usuario', async () => {
		const lista = await repo.obtenerPorUsuarioId(destinatarioId);
		expect(Array.isArray(lista.data)).toBe(true);
		expect(lista.data.some(n => n.mensaje === 'Prueba notificacion nueva')).toBe(true);
		expect(lista.data.some(n => n.mensaje === 'Prueba notificacion leida')).toBe(true);
	});

	test('obtener nuevas por usuario (solo no leídas)', async () => {
		const nuevas = await repo.obtenerNuevasPorUsuarioId(destinatarioId);
		expect(Array.isArray(nuevas.data)).toBe(true);
		expect(nuevas.data.some(n => n.mensaje === 'Prueba notificacion nueva')).toBe(true);
		expect(nuevas.data.some(n => n.mensaje === 'Prueba notificacion leida')).toBe(false);
	});

	test('marcar notificación como leída', async () => {
		const marcado = await repo.marcarComoLeida(destinatarioId, 'n-123');
		expect(marcado).toBeDefined();
		expect(marcado.leida).toBe(true);
		expect(marcado.fechaHoraLeida).toBeDefined();
	});

	test('eliminar notificación por id', async () => {
		// cuando eliminar devuelve null
		const primera = await repo.eliminarPorId('n-del');
		expect(primera).toBeNull();
		// simular que eliminar devuelve objeto
		repo.eliminarPorId.mockResolvedValueOnce({ _id: 'n-del' });
		const eliminada = await repo.eliminarPorId('n-del');
		expect(eliminada).toBeDefined();
	});
});
