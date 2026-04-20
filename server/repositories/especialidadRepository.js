import Especialidad from '../domain/models/Especialidad.js';

class EspecialidadRepository {
    constructor() {
        this.especialidades = [
            { id: '10', nombre: 'Cardiologia', duracionTurnoEnMins: 20, costoConsulta: 25000 },
            { id: '11', nombre: 'Pediatria', duracionTurnoEnMins: 25, costoConsulta: 20000 }
        ];
        this.nextId = 1;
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
                const nuevaEspecialidad = {
                    id: this.nextId++,
                    nombre: especialidad.nombre,
                    duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
                    costoConsulta: especialidad.costoConsulta
                };
                this.especialidades.push(nuevaEspecialidad);
                resolve(nuevaEspecialidad);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.especialidades.find(e => String(e.id) === String(id)) ?? null);
            });
        });
    }

    buscarPorNombre(nombre) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(
                    this.especialidades.find(
                        e => e.nombre.toLowerCase() === nombre.toLowerCase()
                    ) ?? null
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

                    if (datos.nombre) especialidad.nombre = datos.nombre;
                    if (datos.duracionTurnoEnMins != null) {
                        especialidad.duracionTurnoEnMins = datos.duracionTurnoEnMins;
                    }
                    if (datos.costoConsulta != null) {
                        especialidad.costoConsulta = datos.costoConsulta;
                    }

                    resolve(especialidad);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.especialidades.find(
                    e => String(e.id) === String(id)
                );

                this.especialidades = this.especialidades.filter(
                    e => String(e.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }
}

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default EspecialidadRepository;
