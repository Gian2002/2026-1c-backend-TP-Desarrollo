import Practica from '../domain/models/Practica.js';

class PracticaRepository {
    constructor() {
        this.practicas = [
            new Practica("LAB-SANG", "Extracción para análisis de sangre", 15, 12000),
            new Practica("OFT-CONTROL", "Control oftalmológico", 25, 10000),
            new Practica("ODONTO-CLEAN", "Limpieza dental", 45, 25000)
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.practicas);
            });
        });
    }

    crear(practica) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const nuevaPractica = new Practica(practica.codigo, practica.nombre, practica.duracionTurnoEnMins, practica.costo);
                this.practicas.push(nuevaPractica);
                resolve(nuevaPractica);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.practicas.find(p => p.id === id) ?? null);
            });
        });
    }

    buscarPorCodigo(codigo) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(
                    this.practicas.find(p => p.codigo.toLowerCase() === codigo.toLowerCase()) ?? null
                );
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(practica => {

                    if (!practica || !datos) {
                        return resolve(null);
                    }

                    practica.actualizar(datos);
                    resolve(practica);
                });

            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.practicas.find(p => p.id === id);
                this.practicas = this.practicas.filter(p => p.id !== id);

                resolve(eliminado);
            });
        });
    }

    buscarPorNombre(nombre) {
    return new Promise((resolve) => {
        asincronico(() => {
            resolve(
                this.practicas.find(
                    p => p.nombre === nombre
                ) ?? null
            );
        });
    });
    }

    static _instance;

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

export default PracticaRepository;

export const practicaRepository = PracticaRepository.instance();