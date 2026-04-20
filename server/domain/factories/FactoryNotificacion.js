import Notificacion from '../models/Notificacion.js';
import Turno from '../models/Turno.js';

class FactoryNotificacion {
  /**
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearSegunEstadoTurno(turno) {}
}

export default FactoryNotificacion;