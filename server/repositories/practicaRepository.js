const Practica = require('../domain/models/Practica.js');

class PracticaRepository {
    constructor() {
        this.practicas = [{
            "id": "10",
            "codigo": "LAB-SANG",
            "nombre": "Extracción para análisis de sangre",
            "duracionTurnoEnMins": 15,
            "costo": 12000
        },

        {
            "id": "11",
            "codigo": "OFT-CONTROL",
            "nombre": "Control oftalmológico",
            "duracionTurnoEnMins": 25,
            "costo": 10000
        }];
        this.nextId = 1;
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

                const nuevaPractica = {
                    id: this.nextId++,
                    codigo: practica.codigo,
                    nombre: practica.nombre,
                    duracionTurnoEnMins: practica.duracionTurnoEnMins,
                    costo: practica.costo
                };
                this.practicas.push(nuevaPractica);
                resolve(nuevaPractica);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.practicas.find(p => String(p.id) === String(id)) ?? null);
            });
        });
    }

    buscarPorCodigo(codigo) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(
                    this.practicas.find(
                        p => p.codigo.toLowerCase() === codigo.toLowerCase()
                    ) ?? null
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

                    if (datos.codigo) practica.codigo = datos.codigo;
                    if (datos.nombre) practica.nombre = datos.nombre;
                    if (datos.duracionTurnoEnMins) practica.duracionTurnoEnMins = datos.duracionTurnoEnMins;
                    if (datos.costo) practica.costo = datos.costo;

                    resolve(practica);
                });

            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.practicas.find(
                    p => String(p.id) === String(id)
                );

                this.practicas = this.practicas.filter(
                    p => String(p.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }
}



//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

module.exports = PracticaRepository;