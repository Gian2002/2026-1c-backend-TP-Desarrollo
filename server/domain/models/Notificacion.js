const { Usuario } = require('./Usuario');

class Notificacion {
  #id;
  #destinatario;
  #remitente;
  #mensaje;
  #fechaHoraCreacion;
  #fechaHoraLeida;
  
  #leida;

  /**
   * @param {string} id
   * @param {Usuario} destinatario
   * @param {Usuario} remitente
   * @param {string} mensaje
   * @param {Date} fechaHoraCreacion
   * @param {Date|null} fechaHoraLeida
   * @param {boolean} leida
   */
  constructor(id, destinatario, remitente, mensaje, fechaHoraCreacion, fechaHoraLeida = null, leida = false) {
    /** @type {string} */
    this.#id = id;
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
  }

  /**
   * @returns {void}
   */
  marcarComoLeida() {}
}

module.exports = Notificacion;
module.exports.Notificacion = Notificacion;
