const { Notificacion } = require('../models/Notificacion');
const { Turno } = require('../models/Turno');

class FactoryNotificacion {
  /**
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearSegunEstadoTurno(turno) {}
}

module.exports = FactoryNotificacion;
module.exports.FactoryNotificacion = FactoryNotificacion;