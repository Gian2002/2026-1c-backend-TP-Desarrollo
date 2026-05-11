import Usuario from './Usuario.js';

class Notificacion {
  
  #id;
  #destinatario;
  #remitente;
  #mensaje;
  #fechaHoraCreacion;
  #fechaHoraLeida;
  #leida;

  static numId = 1;

  /**
   * @param {Usuario} destinatario - id
   * @param {Usuario} remitente - id
   * @param {string} mensaje
   * @param {Date} fechaHoraCreacion
   * @param {Date|null} fechaHoraLeida
   * @param {boolean} leida
   */
  constructor(destinatario, remitente, mensaje, fechaHoraCreacion, fechaHoraLeida = null, leida = false) {
    /** @type {string} */
    this.#id = String(Notificacion.numId);
    /** @type {Usuario} */
    this.#destinatario = destinatario;
    /** @type {Usuario} */
    this.#remitente = remitente;
    /** @type {string} */
    this.#mensaje = mensaje;
    /** @type {Date} */
    this.#fechaHoraCreacion = fechaHoraCreacion;
    /** @type {Date|null} */
    this.#fechaHoraLeida = fechaHoraLeida;
    /** @type {boolean} */
    this.#leida = leida;

    Notificacion.numId++;
  }

  get id() {
    return this.#id;
  }

  actualizar(data) {
    if (data.destinatario !== undefined) this.#destinatario = data.destinatario;
    if (data.remitente !== undefined) this.#remitente = data.remitente;
    if (data.mensaje !== undefined) this.#mensaje = data.mensaje;
    if (data.fechaHoraCreacion !== undefined) this.#fechaHoraCreacion = data.fechaHoraCreacion;
    if (data.fechaHoraLeida !== undefined) this.#fechaHoraLeida = data.fechaHoraLeida;
    if (data.leida !== undefined) this.#leida = data.leida;
  }

  toJSON() {
    return {
      id: this.#id,
      destinatario: this.#destinatario,
      remitente: this.#remitente,
      mensaje: this.#mensaje,
      fechaHoraCreacion: this.#fechaHoraCreacion,
      fechaHoraLeida: this.#fechaHoraLeida,
      leida: this.#leida
    };
  }

  /**
   * @returns {void}
   */
  marcarComoLeida() {
    this.#leida = true;
    this.#fechaHoraLeida = new Date();
  }
}

export default Notificacion;
