import Turno from './Turno.js';
import Usuario from './Usuario.js';

class CambioEstadoTurno {
  
  #fechaHoraIngreso;
  #estado;
  #turno;
  #usuario;
  #motivo;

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

  get fechaHoraIngreso() {
    return this.#fechaHoraIngreso;
}

  get estado() {
      return this.#estado;
  }

  get turno() {
      return this.#turno;
  }

  get usuario() {
      return this.#usuario;
  }

  get motivo() {
      return this.#motivo;
  }

  actualizar(data) {
    if (data.fechaHoraIngreso !== undefined) this.#fechaHoraIngreso = data.fechaHoraIngreso;
    if (data.estado !== undefined) this.#estado = data.estado;
    if (data.turno !== undefined) this.#turno = data.turno;
    if (data.usuario !== undefined) this.#usuario = data.usuario;
    if (data.motivo !== undefined) this.#motivo = data.motivo;
  }

  toJSON() {
    return {
        fechaHoraIngreso: this.#fechaHoraIngreso,
        estado: this.#estado,
        turno: {
            id: this.#turno?.id
        },
        usuario: this.#usuario,
        motivo: this.#motivo
    };
}
}

export default CambioEstadoTurno;
