class CambioEstadoTurno {
  /**
   * @param {Date} fechaHoraIngreso
   * @param {string} estado - EstadoTurno enum value
   * @param {import('./Turno')} turno
   * @param {import('./Usuario')} usuario
   * @param {string} motivo
   */
  constructor(fechaHoraIngreso, estado, turno, usuario, motivo) {
    /** @type {Date} */
    this.fechaHoraIngreso = fechaHoraIngreso;
    /** @type {string} EstadoTurno */
    this.estado = estado;
    /** @type {import('./Turno')} */
    this.turno = turno;
    /** @type {import('./Usuario')} */
    this.usuario = usuario;
    /** @type {string} */
    this.motivo = motivo;
  }
}

module.exports = CambioEstadoTurno;
