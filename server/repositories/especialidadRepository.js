import Especialidad from '../domain/models/Especialidad.js';

class EspecialidadRepository {
    constructor() {
        this.especialidades = [
            new Especialidad('Cardiologia', 20, 25000),
            new Especialidad('Pediatria', 25, 20000),
            new Especialidad('Dermatologia', 15, 22000)
        ];
    }

    obtenerTodos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.especialidades);
            });
        });
    }

    crear(especialidad) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevaEspecialidad = new Especialidad(especialidad.nombre, especialidad.duracionTurnoEnMins, especialidad.costoConsulta);
                this.especialidades.push(nuevaEspecialidad);
                resolve(nuevaEspecialidad);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.especialidades.find(e => e.id === id) ?? null);
            });
        });
    }

    buscarPorNombre(nombre) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(
                    this.especialidades.find(e => e.nombre.toLowerCase() === nombre.toLowerCase()) ?? null
                );
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorId(id).then(especialidad => {
                    if (!especialidad || !datos) {
                        return resolve(null);
                    }

                    especialidad.actualizar(datos);
                    resolve(especialidad);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.especialidades.find(e => e.id === id);
                this.especialidades = this.especialidades.filter(e => e.id !== id);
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

export default EspecialidadRepository;
