import Turno from '../domain/models/Turno.js';
import { EstadoTurno } from '../domain/enums/Enums.js';
class TurnoRepository {

    constructor() {
        // Sin turnos seed: el flujo de prueba arranca consultando GET /turnos/disponibles
        // y reservando con POST /turnos, así los datos quedan coherentes con los demás repos.
        this.turnos = [];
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
                const nuevoTurno = new Turno(
                    turno.medico,
                    turno.paciente,
                    turno.fechaHora,
                    turno.practica ?? null,
                    turno.estado ?? EstadoTurno.RESERVADO,
                    turno.sede,
                    turno.costo,
                    turno.especialidad ?? null
                );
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

    buscarTurnosPorMedicoYDia(medicoId, fecha) {
        return new Promise((resolve) => {
            asincronico(() => {
                const fechaBuscada = new Date(fecha);
                resolve(
                    this.turnos.filter(t => {
                        const tMedicoId = t.medico?.id !== undefined
                            ? String(t.medico.id)
                            : String(t.medico);

                        const tFecha = new Date(t.fechaHora);

                        return tMedicoId === String(medicoId) &&
                            tFecha.getFullYear() === fechaBuscada.getFullYear() &&
                            tFecha.getMonth() === fechaBuscada.getMonth() &&
                            tFecha.getDate() === fechaBuscada.getDate() &&
                            t.estado !== EstadoTurno.CANCELADO;
                    })
                    
                );
            });
        });
    }

    buscarPorUsuario(tipo, usuarioId) {
    return new Promise((resolve) => {
        asincronico(() => {

            resolve(
                this.turnos.filter(t => {

                    const entidad = t[tipo];
                //Acceso dinamicamente a los atributos usando [], busca en t el atributo que es
                //de tipo medico o paciente, para evitar duplicación de lógica y aprovechar que js no es tipado :)
                    const idEntidad =
                        typeof entidad === 'object'
                            ? entidad?.id
                            : entidad;

                    return String(idEntidad) === String(usuarioId);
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