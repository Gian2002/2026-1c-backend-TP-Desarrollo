import { jest } from '@jest/globals';
import UsuarioService from '../service/usuarioService.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import {
    ErrorUsuarioCamposFaltantes,
    ErrorUsuarioYaExiste,
    ErrorUsuarioNoEncontrado,
    ErrorPasswordInvalida
} from '../errors/usuarioErrors.js';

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
            password: 'Abc12345'
        };

        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue(null);
        usuarioRepo.crear.mockResolvedValue({ id: '1', ...payload });

        const creado = await usuarioService.crearUsuario(payload);

        expect(usuarioRepo.buscarPorNombreUsuario).toHaveBeenCalledWith(payload.nombreUsuario);
        expect(usuarioRepo.crear).toHaveBeenCalledWith(payload);
        expect(creado).toMatchObject(payload);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(usuarioService.crearUsuario({})).rejects.toThrow(ErrorUsuarioCamposFaltantes);
        await expect(usuarioService.crearUsuario({ nombreUsuario: 'soloNombre' })).rejects.toThrow(ErrorUsuarioCamposFaltantes);
    });

    test('rechaza creación si nombre de usuario ya existe', async () => {
        usuarioRepo.buscarPorNombreUsuario.mockResolvedValue({ id: 'existente', nombreUsuario: 'unitario1' });

        await expect(usuarioService.crearUsuario({ nombreUsuario: 'unitario1', password: 'Abc12345' })).rejects.toThrow(ErrorUsuarioYaExiste);
        expect(usuarioRepo.crear).not.toHaveBeenCalled();
    });
});

describe('UsuarioService (integración con DB)', () => {
    let usuarioService;
    let usuarioRepo;
    let adminId;

    const seedUsernames = ['admin', 'user12345', 'dhouse', 'dgray'];

    beforeAll(async () => {
        usuarioRepo = new UsuarioRepository();
        usuarioService = new UsuarioService({ usuarioRepository: usuarioRepo });

        const admin = await usuarioRepo.buscarPorNombreUsuario('admin');
        adminId = admin?._id?.toString();
    });

    beforeEach(async () => {
        usuarioRepo = new UsuarioRepository();
        usuarioService = new UsuarioService({ usuarioRepository: usuarioRepo });

        // Limpiar usuarios de prueba (mantener seed)
        const usuarios = await UsuarioModel.find({});
        const aBorrar = usuarios.filter(u => !seedUsernames.includes(u.nombreUsuario));
        if (aBorrar.length > 0) {
            await UsuarioModel.deleteMany({ _id: { $in: aBorrar.map(u => u._id) } });
        }
    });

    test('obtiene todos los usuarios (seed presente)', async () => {
        const usuarios = await usuarioService.obtenerUsuarios();

        expect(Array.isArray(usuarios)).toBe(true);
        expect(usuarios.length).toBeGreaterThanOrEqual(seedUsernames.length);
    });

    test('obtiene usuario por ID correctamente', async () => {
        if (!adminId) return console.warn('Usuario admin no encontrado en el seed');

        const usuario = await usuarioService.obtenerUsuarioPorId(adminId);

        expect(usuario).toBeDefined();
        expect(usuario.nombreUsuario).toBe('admin');
    });

    test('rechaza obtención si usuario no existe', async () => {
        await expect(usuarioService.obtenerUsuarioPorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });

    test('crea usuario con datos válidos', async () => {
        const payload = {
            nombreUsuario: `testuser${Date.now()}`,
            password: 'Abc12345'
        };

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
        await expect(usuarioService.crearUsuario({ nombreUsuario: 'admin', password: 'Admin1234' })).rejects.toThrow(ErrorUsuarioYaExiste);
    });

    test('actualiza rechaza si usuario no existe', async () => {
        await expect(usuarioService.actualizarUsuarioPorId('507f1f77bcf86cd799999999', { nombreUsuario: 'noexiste' })).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });

    test('validarPassword lanza ErrorPasswordInvalida para contraseñas débiles', async () => {
        expect(() => usuarioService.validarPassword('short')).toThrow(ErrorPasswordInvalida);
    });

    test('actualiza usuario por ID', async () => {
        const nuevo = await usuarioService.crearUsuario({ nombreUsuario: `toUpdate${Date.now()}`, password: 'Pass12345' });

        const update = { nombreUsuario: `updated${Date.now()}` };
        const actualizado = await usuarioService.actualizarUsuarioPorId(nuevo._id.toString(), update);

        expect(actualizado).toBeDefined();
        expect(actualizado.nombreUsuario).toBe(update.nombreUsuario);
    });

    test('elimina usuario por ID', async () => {
        const nuevo = await usuarioService.crearUsuario({ nombreUsuario: `toDelete${Date.now()}`, password: 'Pass12345' });
        const id = nuevo._id.toString();

        const resultado = await usuarioService.eliminarUsuarioPorId(id);
        expect(resultado).toBeDefined();

        await expect(usuarioService.obtenerUsuarioPorId(id)).rejects.toThrow(ErrorUsuarioNoEncontrado);
    });
});
