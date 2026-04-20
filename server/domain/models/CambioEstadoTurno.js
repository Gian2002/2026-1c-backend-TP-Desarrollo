import { Turno } from './Turno.js';
import { Usuario } from './Usuario.js';

export class CambioEstadoTurno {
  /**
   * @param {Date} fechaHoraIngreso
   * @param {string} estado - EstadoTurno enum value
   * @param {Turno} turno
   * @param {Usuario} usuario
   * @param {string} motivo
   */
  constructor(fechaHoraIngreso, estado, turno, usuario, motivo) {
    /** @type {Date} */
    this.#fechaHoraIngreso = fechaHoraIngreso;
    /** @type {string} EstadoTurno */
    this.#estado = estado;
    /** @type {Turno} */
    this.#turno = turno;
    /** @type {Usuario} */
    this.#usuario = usuario;
    /** @type {string} */
    this.#motivo = motivo;
  }

}
