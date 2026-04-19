const Notificacion = require('../models/Notificacion');

class FactoryNotificacion {
  /**
   * @param {import('../models/Turno')} turno
   * @returns {Notificacion}
   */
  static crearSegunEstadoTurno(turno) {}
}

module.exports = FactoryNotificacion;
