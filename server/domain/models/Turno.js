class Turno {
  /**
   * @param {string} id
   * @param {import('./Medico')} medico
   * @param {import('./Paciente')} paciente
   * @param {Date} fechaHora
   * @param {import('./Practica')} practica
   * @param {string} estado - EstadoTurno enum value
   * @param {import('./Sede')} sede
   * @param {number} costo
   */
  constructor(id, medico, paciente, fechaHora, practica, estado, sede, costo) {
    /** @type {string} */
    this.id = id;
    /** @type {import('./Medico')} */
    this.medico = medico;
    /** @type {import('./Paciente')} */
    this.paciente = paciente;
    /** @type {Date} */
    this.fechaHora = fechaHora;
    /** @type {import('./Practica')} */
    this.practica = practica;
    /** @type {string} EstadoTurno */
    this.estado = estado;
    /** @type {import('./Sede')} */
    this.sede = sede;
    /** @type {import('./CambioEstadoTurno')[]} */
    this.historialEstados = [];
    /** @type {number} */
    this.costo = costo;
  }

  /**
   * @param {string} nuevoEstado - EstadoTurno enum value
   * @param {import('./Usuario')} quien
   * @param {string} motivo
   * @returns {void}
   */
  actualizarEstado(nuevoEstado, quien, motivo) {}
}

module.exports = Turno;
