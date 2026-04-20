import Practica from '../domain/models/Practica.js';

class PracticaRepository {
    constructor() {
        this.practicas = [
            new Practica("LAB-SANG", "Extracción para análisis de sangre", 15, 12000),
            new Practica("OFT-CONTROL", "Control oftalmológico", 25, 10000)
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

export default PracticaRepository;