import SedeRepository from '../repositories/sedeRepository.js';
import {
    ErrorSedeCamposFaltantes,
    ErrorSedeYaExiste,
    ErrorSedeNoEncontrada
} from '../errors/sedeErrors.js';
import { nombreSedeSchema, direccionSedeSchema } from '../validators/sedeValidator.js';
import { ErrorSedeInvalida } from '../errors/sedeErrors.js';

class SedeService {
    static _instance;

    constructor({
        sedeRepository = SedeRepository.instance()
    } = {}) {
        this.sedeRepository = sedeRepository;
    }


    obtenerSedes() {
        return this.sedeRepository.obtenerTodos();
    }

    obtenerSedePorId(id) {
        return this.sedeRepository.buscarPorId(id)
            .then(sede => this.validarExistencia(id, sede));
    }

    obtenerSedePorNombre(nombre) {
        return this.sedeRepository.buscarPorNombre(nombre);
    }

    validarNombreSede(sede) {
        if (sede.nombre !== undefined) {
        const resultado = nombreSedeSchema.safeParse(sede.nombre);
        
            if (!resultado.success) {
            throw new ErrorSedeInvalida(resultado.error.issues);
            }
        }
    }   

    validarDireccionSede(sede) {
        if (sede.direccion !== undefined) {
        const resultado = direccionSedeSchema.safeParse(sede.direccion);
        
            if (!resultado.success) {
            throw new ErrorSedeInvalida(resultado.error.issues);
            }
        }
    } 

    crearSede(sede) {
        if (!sede || !sede.nombre || !sede.direccion) {
            return Promise.reject(new ErrorSedeCamposFaltantes(sede));
        }

        this.validarNombreSede(sede);
        this.validarDireccionSede(sede);

        return this.sedeRepository.buscarPorNombre(sede.nombre)
            .then(existente => {
                if (existente) {
                    throw new ErrorSedeYaExiste(sede.nombre);
                }

                return this.sedeRepository.crear(sede);
            });
    }

    eliminarSedePorId(id) {
        return this.sedeRepository.buscarPorId(id).then((sede) => {
            this.validarExistencia(id, sede);
            return this.sedeRepository.eliminarPorId(sede.id);
        });
    }

    actualizarSedePorId(id, sede) {
        this.validarNombreSede(sede);
        this.validarDireccionSede(sede);
        
        return this.sedeRepository.actualizarPorId(id, sede)
            .then(sede => this.validarExistencia(id, sede));
    }

    validarExistencia(id, sede) {
        if (!sede) {
            throw new ErrorSedeNoEncontrada(id);
        }
        return sede;
    }

    // validarExistenciaNombre(nombre, sede) {
    //     if (!sede) {
    //         throw new ErrorSedeNoEncontrada(nombre);
    //     }
    //     return sede;
    // }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default SedeService;