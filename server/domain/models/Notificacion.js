import Usuario from './Usuario.js';

class Notificacion {
  
  #id;
  #destinatario;
  #remitente;
  #mensaje;
  #fechaHoraCreacion;
  #fechaHoraLeida;
  #leida;
  #diaVisible;
  #turnoId;

  static numId = 1;

  /**
   * @param {Usuario} destinatario - id
   * @param {Usuario} remitente - id
   * @param {string} mensaje
   * @param {Date} fechaHoraCreacion
   * @param {Date|null} fechaHoraLeida
   * @param {boolean} leida
  * @param {Date|null} diaVisible - fecha a partir de la cual la notificación es visible
   * @param {string|null} turnoId - id del turno relacionado (si aplica)
   */
  constructor(destinatario, remitente, mensaje, fechaHoraCreacion, fechaHoraLeida = null, leida = false, diaVisible = null, turnoId = null) {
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
    /** @type {Date|null} */
    this.#diaVisible = diaVisible;
    /** @type {string|null} */
    this.#turnoId = turnoId;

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
    if (data.diaVisible !== undefined) this.#diaVisible = data.diaVisible;
    if (data.turnoId !== undefined) this.#turnoId = data.turnoId;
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
      , diaVisible: this.#diaVisible
      , turnoId: this.#turnoId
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
