import Turno from '../domain/models/Turno.js';
import Medico from '../domain/models/Medico.js';
import Paciente from '../domain/models/Paciente.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
import MedicosRepository from './medicoRepository.js';
import PacientesRepository from './pacientesRepository.js';

class TurnoRepository{
    constructor() {
        const medicos = MedicosRepository.instance().medicos;
        const pacientes = PacientesRepository.instance().pacientes;
        this.turnos = [
            new Turno(
                new Medico(null, "12345", "Dr.House", null, null, null, null),
                new Paciente(null, "Leo Messi", "35123456", new Date("1995-04-12"), null, null, []),
                new Date("2026-04-21T16:00:00Z"),
                null,
                EstadoTurno.RESERVADO,
                null,
                0
            ),
            new Turno(
                new Medico(null, "12346", "Dr.Gray", null, null, null, null),
                new Paciente(null, "Carolina Lorenzini", "35923446", new Date("1980-04-12"), null, null, []),
               new Date("2026-04-21T16:00:00Z"),
                null,
                EstadoTurno.RESERVADO,
                null,
                0
            )
        ];
    }

    obtenerTodos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.turnos);
            });
        });
    }

    crear(turno) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevoTurno = new Turno(turno.medico, turno.paciente, turno.fechaHora, 
                    turno.practica, turno.estado, turno.sede, turno.costo);
                this.turnos.push(nuevoTurno);
                resolve(nuevoTurno);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.turnos.find(t => String(t.id) === String(id)) ?? null);
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const eliminado = this.turnos.find(
                    t => String(t.id) === String(id)
                );

                this.turnos = this.turnos.filter(
                    t => String(t.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }

    cancelarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turno = this.turnos.find(
                    t => String(t.id) === String(id)
                );
                turno.actualizar({ estado: EstadoTurno.CANCELADO });
                resolve(turno);
            });
        });
    }

    buscarPorMedicoYFecha(medicoId, fechaHora) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.turnos.forEach(t => {
                    console.log('t.medico:', t.medico, '| tipo:', typeof t.medico);
                    console.log('t.fechaHora:', t.fechaHora, '| tipo:', typeof t.fechaHora);
                });
                resolve(this.turnos.find(t => {
                    const tMedicoId = t.medico?.id !== undefined ? String(t.medico.id) : String(t.medico);
                    const tFecha = new Date(t.fechaHora).toISOString();
                    const inputFecha = new Date(fechaHora).toISOString();
                    return tMedicoId === String(medicoId) && tFecha === inputFecha;
                }) ?? null);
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

export default TurnoRepository;