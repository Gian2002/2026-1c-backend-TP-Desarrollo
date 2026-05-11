import Medico from '../domain/models/Medico.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import Especialidad from '../domain/models/Especialidad.js';

class MedicosRepository {

    static _instance;

    constructor() {
        this.medicos = [
            new Medico(null, "12345", "Dr.House", [], [], [], [new DisponibilidadHoraria(DiaSemana.SABADO, "09:00", "13:00")]),
            new Medico(null, "12346", "Dr.Gray", [], [], [], [])
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos);
            });
        });
    }

    crear(medico) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const nuevoMedico = new Medico(medico.usuario, medico.matricula, medico.nombre, medico.especialidades || [], medico.practicas || [], medico.sedes || [], medico.disponibilidades || []);
                this.medicos.push(nuevoMedico);
                resolve(nuevoMedico);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos.find(m => m.id === id) ?? null);
            });
        });
    }

    buscarPorMatricula(matricula) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos.find(m => m.matricula === matricula) ?? null);
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(medico => {

                    if (!medico || !datos) {
                        return resolve(null);
                    }

                    medico.actualizar(datos);
                    resolve(medico);
                });

            });
        });

    }

    actualizarDisponibilidadesPorId(id, body) {
        return new Promise((resolve) => {
            asincronico(() => { 
                this.buscarPorId(id).then(medico => {

                    if (!medico || !body || !body.disponibilidades) {
                        return resolve(null);
                    }

                    medico.definirDisponibilidad(body.disponibilidades);
                    resolve(medico);
                });

            });
        });

    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.medicos.find(m => m.id === id);
                this.medicos = this.medicos.filter(m => m.id !== id);

                resolve(eliminado);
            });
        });
    }

    reemplazarDisponibilidadesPorId(id, body) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorId(id).then(medico => {
                    if (!medico || !body || !body.disponibilidades) {
                        return resolve(null);
                    }

                    medico.reemplazarDisponibilidad(body.disponibilidades);
                    resolve(medico);
                });
            });
        });
    }

    eliminarDisponibilidadPorMedicoId(id, diaSemana, horaDesde, horaHasta) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorId(id).then(medico => {
                    if (!medico) {
                        return resolve(null);
                    }

                    medico.eliminarDisponibilidad(diaSemana, horaDesde, horaHasta);
                    resolve(medico);
                });
            });
        });
    }

    agregarEspecialidadPorMedicoId(idMedico, especialidad) {
    return new Promise((resolve) => {
        asincronico(() => {

            this.buscarPorId(idMedico).then(medico => {

                if (!medico) return resolve(null);

                medico.especialidades.push(especialidad); 

                resolve(medico);
            });

        });
    });
    }

    eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad) {

    return new Promise((resolve) => {
        asincronico(() => {

            this.buscarPorId(idMedico).then(medico => {

                if (!medico) return resolve(null);

                medico.eliminarEspecialidad(idEspecialidad);

                resolve(medico);
            });

        });
    });
}

agregarPracticaPorMedicoId(idMedico, practica) {

    return new Promise((resolve) => {
        asincronico(() => {

            this.buscarPorId(idMedico).then(medico => {

                if (!medico) return resolve(null);

                medico.agregarPractica(practica);

                resolve(medico);
            });

        });
    });
}

eliminarPracticaPorMedicoId(idMedico, idPractica) {

    return new Promise((resolve) => {
        asincronico(() => {

            this.buscarPorId(idMedico).then(medico => {

                if (!medico) return resolve(null);

                medico.eliminarPractica(idPractica);

                resolve(medico);
            });

        });
    });
}

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

export default MedicosRepository