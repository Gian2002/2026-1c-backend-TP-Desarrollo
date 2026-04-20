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
                resolve(this.sedes.find(s => String(s.id) === String(id)) ?? null);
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

                    if (datos.nombre) sede.nombre = datos.nombre;
                    if (datos.direccion) sede.direccion = datos.direccion;

                    resolve(sede);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.sedes.find(
                    s => String(s.id) === String(id)
                );

                this.sedes = this.sedes.filter(
                    s => String(s.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }
}

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default SedeRepository;
