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
   * @param {Usuario} destinatario
   * @param {Usuario} remitente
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

  /**
   * @returns {void}
   */
  marcarComoLeida() {}
}

export default Notificacion;
