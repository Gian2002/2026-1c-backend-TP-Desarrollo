import Turno from '../models/Turno.js';
import Especialidad from '../models/Especialidad.js';
import Practica from '../models/Practica.js';
import Medico from '../models/Medico.js';

class Agenda {
  /**
   * @param {Especialidad} especialidad
   * @param {Medico} medico
   * @returns {Turno[]}
   */
  static generarTurnosPara(especialidad, medico) {}

  /**
   * @param {Practica} practica
   * @param {Medico} medico
   * @returns {Turno[]}
   */
  static generarTurnosParaPractica(practica, medico) {}

  /**
   * @param {Medico} medico
   * @returns {Turno[]}
   */
  static refrescarTurnosSegunDisponibilidadDel(medico) {}
}

export default Agenda;
