class Notificacion {
  /**
   * @param {string} id
   * @param {import('./Usuario')} destinatario
   * @param {import('./Usuario')} remitente
   * @param {string} mensaje
   * @param {Date} fechaHoraCreacion
   * @param {Date|null} fechaHoraLeida
   * @param {boolean} leida
   */
  constructor(id, destinatario, remitente, mensaje, fechaHoraCreacion, fechaHoraLeida = null, leida = false) {
    /** @type {string} */
    this.id = id;
    /** @type {import('./Usuario')} */
    this.destinatario = destinatario;
    /** @type {import('./Usuario')} */
    this.remitente = remitente;
    /** @type {string} */
    this.mensaje = mensaje;
    /** @type {Date} */
    this.fechaHoraCreacion = fechaHoraCreacion;
    /** @type {Date|null} */
    this.fechaHoraLeida = fechaHoraLeida;
    /** @type {boolean} */
    this.leida = leida;
  }

  /**
   * @returns {void}
   */
  marcarComoLeida() {}
}

module.exports = Notificacion;
