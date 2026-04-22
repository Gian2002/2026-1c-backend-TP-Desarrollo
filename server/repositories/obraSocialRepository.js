import ObraSocial from '../domain/models/ObraSocial.js';

class obraSocialRepository {
    constructor() {
        this.obraSociales = [
            new ObraSocial("OSDE", [null]),
            new ObraSocial("Luis Pasteur", [null]),
            new ObraSocial("Galeno", [null])
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.obraSociales);
            });
        });
    }

    crear(obraSocial) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const nuevaObrasocial = new ObraSocial(obraSocial.nombre, obraSocial.plan);
                this.obraSociales.push(nuevaObrasocial);
                resolve(nuevaObrasocial);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.obraSociales.find(p => String(p.id) === String(id)) ?? null);
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(obraSocial => {

                    if (!obraSocial || !datos) {
                        return resolve(null);
                    }

                    if (datos.nombre) obraSocial.nombre = datos.nombre;
                    if (datos.plan) obraSocial.plan = datos.plan;

                    resolve(obraSocial);
                });

            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.obraSociales.find(
                    p => String(p.id) === String(id)
                );

                this.obraSociales = this.obraSociales.filter(
                    p => String(p.id) !== String(id)
                );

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

//Agregar plan!! 


//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

export default obraSocialRepository;