import Sede from '../domain/models/Sede.js';

class SedeRepository {
    constructor() {
        this.sedes = [
            new Sede('Sede Centro', 'Av. Siempreviva 123'),
            new Sede('Sede Norte', 'Calle Falsa 456')
        ];
    }

    obtenerTodos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.sedes);
            });
        });
    }

    crear(sede) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevaSede = new Sede(sede.nombre, sede.direccion);
                this.sedes.push(nuevaSede);
                resolve(nuevaSede);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.sedes.find(s => s.id === id) ?? null);
            });
        });
    }

    buscarPorNombre(nombre) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(
                    this.sedes.find(s => s.nombre.toLowerCase() === nombre.toLowerCase()) ?? null
                );
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorId(id).then(sede => {
                    if (!sede || !datos) {
                        return resolve(null);
                    }
                    sede.actualizar(datos);
                    resolve(sede);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.sedes.find(s => s.id === id);
                this.sedes = this.sedes.filter(s => s.id !== id);

                resolve(eliminado);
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

export default SedeRepository;
