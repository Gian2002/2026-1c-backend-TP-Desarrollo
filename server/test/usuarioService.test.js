import { jest } from '@jest/globals';
import UsuarioService from '../service/usuarioService.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import {
    ErrorUsuarioCamposFaltantes,
    ErrorUsuarioYaExiste,
    ErrorUsuarioNoEncontrado,
    ErrorPasswordInvalida,
    ErrorRolInvalido
} from '../errors/usuarioErrors.js';

import { createRepoMock } from './mocks.js';

describe('UsuarioService (unitario)', () => {
    let usuarioRepo;
    let usuarioService;

    beforeEach(() => {
        usuarioRepo = {
            obtenerTodos: jest.fn(),
            buscarPorId: jest.fn(),
            buscarPorNombreUsuario: jest.fn(),
            crear: jest.fn(),
            actualizarPorId: jest.fn(),
            eliminarPorId: jest.fn()
        };

        usuarioService = new UsuarioService({ usuarioRepository: usuarioRepo });
    });

    test('crea usuario con repositorio mockeado', async () => {
        const payload = {
            nombreUsuario: 'unitario1',
            password: 'Abc12345',
            email: 'unitario1@test.com'
        };

        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue(null);
        usuarioRepo.crear.mockResolvedValue({ id: '1', ...payload });

        const creado = await usuarioService.crearUsuario(payload);

        expect(usuarioRepo.buscarPorNombreUsuario).toHaveBeenCalledWith(payload.nombreUsuario);
        expect(usuarioRepo.crear).toHaveBeenCalledWith({ ...payload, rol: 'paciente' });
        expect(creado).toMatchObject(payload);
    });

    test('asigna rol paciente por defecto si no se envía', async () => {
        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue(null);
        usuarioRepo.crear.mockResolvedValue({ id: '1' });

        await usuarioService.crearUsuario({ nombreUsuario: 'sinrol', password: 'Abc12345', email: 'sinrol@test.com' });

        expect(usuarioRepo.crear).toHaveBeenCalledWith(expect.objectContaining({ rol: 'paciente' }));
    });

    test('persiste el rol medico cuando el registro lo pide', async () => {
        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue(null);
        usuarioRepo.crear.mockResolvedValue({ id: '1' });

        await usuarioService.crearUsuario({ nombreUsuario: 'dr', password: 'Abc12345', email: 'dr@test.com', rol: 'medico' });

        expect(usuarioRepo.crear).toHaveBeenCalledWith(expect.objectContaining({ rol: 'medico' }));
    });

    test('rechaza registro con rol admin', async () => {
        await expect(usuarioService.crearUsuario({
            nombreUsuario: 'hacker', password: 'Abc12345', email: 'hacker@test.com', rol: 'admin'
        })).rejects.toThrow(ErrorRolInvalido);
        expect(usuarioRepo.crear).not.toHaveBeenCalled();
    });

    test('rechaza registro con rol inexistente', async () => {
        await expect(usuarioService.crearUsuario({
            nombreUsuario: 'raro', password: 'Abc12345', email: 'raro@test.com', rol: 'superuser'
        })).rejects.toThrow(ErrorRolInvalido);
        expect(usuarioRepo.crear).not.toHaveBeenCalled();
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(usuarioService.crearUsuario({})).rejects.toThrow(ErrorUsuarioCamposFaltantes);
        await expect(usuarioService.crearUsuario({ nombreUsuario: 'soloNombre' })).rejects.toThrow(ErrorUsuarioCamposFaltantes);
    });

    test('rechaza creación si nombre de usuario ya existe', async () => {
        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue({ id: 'existente', nombreUsuario: 'unitario1' });

        await expect(usuarioService.crearUsuario({ nombreUsuario: 'unitario1', password: 'Abc12345', email: 'unitario1@test.com' })).rejects.toThrow(ErrorUsuarioYaExiste);
        expect(usuarioRepo.crear).not.toHaveBeenCalled();
    });
});

describe('UsuarioService (sin DB — mocks)', () => {
    let usuarioService;
    let usuarioRepo;

    const seedUsers = [
        { _id: 'u-admin', nombreUsuario: 'admin', password: 'Admin1234', email: 'admin@test.com' },
        { _id: 'u-user1', nombreUsuario: 'user12345', password: 'Pass1', email: 'user1@test.com' },
        { _id: 'u-dhouse', nombreUsuario: 'dhouse', password: 'Pass2', email: 'dhouse@test.com' },
        { _id: 'u-dgray', nombreUsuario: 'dgray', password: 'Pass3', email: 'dgray@test.com' }
    ];

    beforeEach(() => {
        const users = [...seedUsers];

        usuarioRepo = createRepoMock({
            obtenerTodos: jest.fn().mockImplementation(async () => [...users]),
            buscarPorNombreUsuario: jest.fn().mockImplementation(async (nombre) => users.find(u => u.nombreUsuario === nombre) || null),
            buscarPorId: jest.fn().mockImplementation(async (id) => users.find(u => String(u._id) === String(id) || String(u.id) === String(id)) || null),
            crear: jest.fn().mockImplementation(async (payload) => {
                const nuevo = { _id: 'u-' + Math.random().toString(36).slice(2,7), ...payload };
                users.push(nuevo);
                return Object.assign({}, nuevo);
            }),
            actualizarPorId: jest.fn().mockImplementation(async (id, data) => {
                const u = users.find(x => String(x._id) === String(id) || String(x.id) === String(id));
                if (!u) return null;
                Object.assign(u, data);
                return Object.assign({}, u);
            }),
            eliminarPorId: jest.fn().mockImplementation(async (id) => {
                const idx = users.findIndex(x => String(x._id) === String(id) || String(x.id) === String(id));
                if (idx === -1) return null;
                const [r] = users.splice(idx, 1);
                return Object.assign({}, r);
            })
        });

        usuarioService = new UsuarioService({ usuarioRepository: usuarioRepo });
    });

    test('obtiene todos los usuarios (seed presente)', async () => {
        const usuarios = await usuarioService.obtenerUsuarios();
        expect(Array.isArray(usuarios)).toBe(true);
        expect(usuarios.length).toBeGreaterThanOrEqual(seedUsers.length);
    });

    test('obtiene usuario por ID correctamente', async () => {
        const admin = await usuarioRepo.buscarPorNombreUsuario('admin');
        const usuario = await usuarioService.obtenerUsuarioPorId(admin._id, { rol: 'admin' });
        expect(usuario).toBeDefined();
        expect(usuario.nombreUsuario).toBe('admin');
    });

    test('rechaza obtención si usuario no existe', async () => {
        await expect(usuarioService.obtenerUsuarioPorId('507f1f77bcf86cd799999999', { rol: 'admin' })).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });

    test('crea usuario con datos válidos', async () => {
        const payload = { nombreUsuario: `testuser${Date.now()}`, password: 'Abc12345', email: 'test@test.com' };
        const creado = await usuarioService.crearUsuario(payload);
        expect(creado).toBeDefined();
        expect(creado.nombreUsuario).toBe(payload.nombreUsuario);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(usuarioService.crearUsuario({})).rejects.toThrow(ErrorUsuarioCamposFaltantes);
        await expect(usuarioService.crearUsuario({ nombreUsuario: 'soloNombre' })).rejects.toThrow(ErrorUsuarioCamposFaltantes);
        await expect(usuarioService.crearUsuario({ password: '1234' })).rejects.toThrow(ErrorUsuarioCamposFaltantes);
    });

    test('rechaza creación si nombre de usuario ya existe', async () => {
        await expect(usuarioService.crearUsuario({ nombreUsuario: 'admin', password: 'Admin1234', email: 'admin@test.com' })).rejects.toThrow(ErrorUsuarioYaExiste);
    });

    test('actualiza rechaza si usuario no existe', async () => {
        await expect(usuarioService.actualizarUsuarioPorId('507f1f77bcf86cd799999999', { nombreUsuario: 'noexiste' }, { rol: 'admin' })).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });

    test('validarPassword lanza ErrorPasswordInvalida para contraseñas débiles', async () => {
        expect(() => usuarioService.validarPassword('short')).toThrow(ErrorPasswordInvalida);
    });

    test('actualiza usuario por ID', async () => {
        const nuevo = await usuarioService.crearUsuario({ nombreUsuario: `toUpdate${Date.now()}`, password: 'Pass12345', email: 'update@test.com' });
        const update = { nombreUsuario: `updated${Date.now()}` };
        const actualizado = await usuarioService.actualizarUsuarioPorId(nuevo._id || nuevo.id, update, { rol: 'admin' });
        expect(actualizado).toBeDefined();
        expect(actualizado.nombreUsuario).toBe(update.nombreUsuario);
    });

    test('elimina usuario por ID', async () => {
        const nuevo = await usuarioService.crearUsuario({ nombreUsuario: `toDelete${Date.now()}`, password: 'Pass12345', email: 'delete@test.com' });
        const id = nuevo._id || nuevo.id;
        const resultado = await usuarioService.eliminarUsuarioPorId(id);
        expect(resultado).toBeDefined();
        await expect(usuarioService.obtenerUsuarioPorId(id, { rol: 'admin' })).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });
});
