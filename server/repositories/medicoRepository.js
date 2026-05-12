import Medico from '../domain/models/Medico.js';
import Usuario from '../domain/models/Usuario.js';
import DisponibilidadHoraria from '../domain/models/DisponibilidadHoraria.js';
import EspecialidadRepository from './especialidadRepository.js';
import PracticaRepository from './practicaRepository.js';
import SedeRepository from './sedeRepository.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import Especialidad from '../domain/models/Especialidad.js';

class MedicoRepository {

    static _instance;

    constructor() {
        const especialidades = EspecialidadRepository.instance().especialidades;
        const practicas = PracticaRepository.instance().practicas;
        const sedes = SedeRepository.instance().sedes;

        const [cardio, pediatria, dermatologia] = especialidades;
        const [labSang, oftControl, odontoClean] = practicas;
        const [centro, norte] = sedes;

        this.medicos = [
            new Medico(
                new Usuario('dhouse', '1234'),
                "12345", "Dr. House",
                [cardio, pediatria],
                [labSang, oftControl],
                [centro, norte],
                [
                    // Cardiología en Centro: lunes 09-13
                    new DisponibilidadHoraria(DiaSemana.LUNES, "09:00", "13:00", centro, cardio, null),
                    // Pediatría en Centro: miércoles 14-18
                    new DisponibilidadHoraria(DiaSemana.MIERCOLES, "14:00", "18:00", centro, pediatria, null),
                    // LAB-SANG en Norte: sábado 09-13
                    new DisponibilidadHoraria(DiaSemana.SABADO, "09:00", "13:00", norte, null, labSang),
                    // OFT-CONTROL en Centro: lunes 14-17
                    new DisponibilidadHoraria(DiaSemana.LUNES, "14:00", "17:00", centro, null, oftControl)
                ]
            ),
            new Medico(
                new Usuario('dgray', '1234'),
                "12346", "Dra. Gray",
                [dermatologia],
                [odontoClean],
                [centro],
                [
                    // Dermatología en Centro: martes 10-16
                    new DisponibilidadHoraria(DiaSemana.MARTES, "10:00", "16:00", centro, dermatologia, null),
                    // ODONTO-CLEAN en Centro: jueves 10-16
                    new DisponibilidadHoraria(DiaSemana.JUEVES, "10:00", "16:00", centro, null, odontoClean)
                ]
            )
        ];
    }

    obtenerTodos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.medicos);
            });
        });
    }

    crear(medico) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevoMedico = new Medico(medico.usuario, medico.matricula, medico.nombre, medico.especialidades || [], medico.practicas || [], medico.sedes || [], medico.disponibilidades || []);
                this.medicos.push(nuevoMedico);
                resolve(nuevoMedico);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.medicos.find(m => m.id === id) ?? null);
            });
        });
    }

    buscarPorMatricula(matricula) {
        return new Promise((resolve) => {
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

export default MedicoRepository;