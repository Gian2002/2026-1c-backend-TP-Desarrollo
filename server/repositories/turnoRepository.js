import Turno from '../domain/models/Turno.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
class TurnoRepository {
    constructor() {
        this.turnos = [
            new Turno("1", "2", new Date("2026-05-10"), "1", EstadoTurno.RESERVADO, "1", 0),
            new Turno("2", "1", new Date("2026-05-11"), "1", EstadoTurno.RESERVADO, "2", 0),
            new Turno("1", "2", new Date("2026-04-10"), "1", EstadoTurno.CANCELADO, "1", 0),
            new Turno("1", "2", new Date("2026-04-11"), "1", EstadoTurno.CANCELADO, "1", 0),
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
                const nuevoTurno = new Turno(turno.medico, turno.paciente, turno.fechaHora, turno.practica, EstadoTurno.CONFIRMADO, turno.sede, turno.costo);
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

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turno = this.turnos.find(
                    t => String(t.id) === String(id)
                );
                turno.actualizar(datos);
                resolve(turno);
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
                resolve(this.turnos.find(t => {
                    const tMedicoId = t.medico?.id !== undefined
                        ? String(t.medico.id)
                        : String(t.medico);

                    const tDate = new Date(t.fechaHora);
                    const inputDate = new Date(fechaHora);

                    if (isNaN(tDate) || isNaN(inputDate)) return false;

                    return tMedicoId === String(medicoId) &&
                        tDate.getTime() === inputDate.getTime();
                }) ?? null);
            });
        });
    }

    buscarPorPaciente(pacienteId) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(
                    this.turnos.filter(t => {
                        const idPacienteTurno =
                            typeof t.paciente === "object"
                                ? t.paciente?.id
                                : t.paciente;

                        return String(idPacienteTurno) === String(pacienteId);
                    })
                );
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