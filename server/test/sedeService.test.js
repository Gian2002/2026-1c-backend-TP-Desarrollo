import SedeService from '../service/sedeService.js';
import SedeRepository from '../repositories/sedeRepository.js';
import { SedeModel } from '../domain/schemas/SedeSchema.js';
import {
    ErrorSedeCamposFaltantes,
    ErrorSedeYaExiste,
    ErrorSedeNoEncontrada
} from '../errors/sedeErrors.js';

describe('SedeService (integración con DB)', () => {
    let sedeService;
    let sedeRepo;

    let sedeCentroId;

    beforeAll(async () => {
        sedeRepo = new SedeRepository();
        sedeService = new SedeService({ sedeRepository: sedeRepo });

        const sedes = await sedeRepo.obtenerTodos();
        const sedeCentro = sedes.find(s => s.nombre === 'Sede Centro');

        sedeCentroId = sedeCentro?._id?.toString();
    });

    beforeEach(async () => {
        sedeRepo = new SedeRepository();
        sedeService = new SedeService({ sedeRepository: sedeRepo });

        // Limpiar sedes de prueba (mantener seed)
        const sedes = await SedeModel.find({});
        const sedesABorrar = sedes.filter(s => {
            return s.nombre !== 'Sede Centro' && s.nombre !== 'Sede Norte';
        });
        if (sedesABorrar.length > 0) {
            await SedeModel.deleteMany({ _id: { $in: sedesABorrar.map(s => s._id) } });
        }
    });

    test('obtiene todas las sedes del seed', async () => {
        const sedes = await sedeService.obtenerSedes();

        expect(sedes).toBeDefined();
        expect(Array.isArray(sedes)).toBe(true);
        expect(sedes.length).toBeGreaterThanOrEqual(2);
    });

    test('obtiene sede por ID correctamente', async () => {
        if (!sedeCentroId) {
            console.warn('Sede Centro no encontrada en el seed');
            return;
        }

        const sede = await sedeService.obtenerSedePorId(sedeCentroId);

        expect(sede).toBeDefined();
        expect(sede.nombre).toBe('Sede Centro');
        expect(sede.direccion).toBe('Av. Siempreviva 123');
    });

    test('obtiene sede por nombre correctamente', async () => {
        const sede = await sedeService.obtenerSedePorNombre('Sede Centro');

        expect(sede).toBeDefined();
        expect(sede.nombre).toBe('Sede Centro');
    });

    test('rechaza obtención si sede no existe', async () => {
        await expect(sedeService.obtenerSedePorId('507f1f77bcf86cd799999999')).rejects.toThrow(ErrorSedeNoEncontrada);
    });

    test('crea sede con datos válidos', async () => {
        const payload = {
            nombre: `Sede Test ${Date.now()}`,
            direccion: `Calle Test ${Date.now()}`
        };

        const resultado = await sedeService.crearSede(payload);

        expect(resultado).toBeDefined();
        expect(resultado.nombre).toBe(payload.nombre);
        expect(resultado.direccion).toBe(payload.direccion);
    });

    test('rechaza creación si faltan campos obligatorios', async () => {
        await expect(sedeService.crearSede({})).rejects.toThrow(ErrorSedeCamposFaltantes);
        await expect(sedeService.crearSede({ nombre: 'Test' })).rejects.toThrow(ErrorSedeCamposFaltantes);
        await expect(sedeService.crearSede({ direccion: 'Calle Test' })).rejects.toThrow(ErrorSedeCamposFaltantes);
    });

    test('rechaza creación si sede ya existe por nombre', async () => {
        await expect(sedeService.crearSede({
            nombre: 'Sede Centro',
            direccion: 'Otra dirección'
        })).rejects.toThrow(ErrorSedeYaExiste);
    });

    test('actualiza sede por ID', async () => {
        const nuevaSede = await sedeService.crearSede({
            nombre: `Sede Actualizable ${Date.now()}`,
            direccion: 'Dirección Original'
        });

        const actualizacion = { direccion: 'Dirección Actualizada' };
        const resultado = await sedeService.actualizarSedePorId(nuevaSede._id.toString(), actualizacion);

        expect(resultado.direccion).toBe('Dirección Actualizada');
    });

    test('elimina sede por ID', async () => {
        const sedeAEliminar = await sedeService.crearSede({
            nombre: `Sede a Eliminar ${Date.now()}`,
            direccion: 'Dirección a Eliminar'
        });

        const idAEliminar = sedeAEliminar._id.toString();
        const resultado = await sedeService.eliminarSedePorId(idAEliminar);

        expect(resultado).toBeDefined();

        await expect(sedeService.obtenerSedePorId(idAEliminar)).rejects.toThrow(ErrorSedeNoEncontrada);
    });
});
