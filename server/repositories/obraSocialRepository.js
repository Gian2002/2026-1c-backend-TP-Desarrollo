const ObraSocial = require('../domain/models/ObraSocial.js');

class obraSocialRepository {
    constructor() {
        this.obraSociales = [{ "id": "10", "nombre": "OSDE", "planes": [null] },
        { "id": "11", "nombre": "Luis Pasteur", "planes": [null] }, { "id": "12", "nombre": "Galeno", "planes": [null] }];
        this.nextId = 1;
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

                const nuevaObrasocial = {
                    id: this.nextId++,
                    nombre: obraSocial.nombre,
                    plan: obraSocial.plan
                };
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
}

//Agregar plan!! 


//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

module.exports = obraSocialRepository;