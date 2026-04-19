const Turno = require('../models/Turno');

class Agenda {
  /**
   * @param {import('../models/Especialidad')} especialidad
   * @param {import('../models/Medico')} medico
   * @returns {Turno[]}
   */
  static generarTurnosPara(especialidad, medico) {}

  /**
   * @param {import('../models/Practica')} practica
   * @param {import('../models/Medico')} medico
   * @returns {Turno[]}
   */
  static generarTurnosParaPractica(practica, medico) {}

  /**
   * @param {import('../models/Medico')} medico
   * @returns {Turno[]}
   */
  static refrescarTurnosSegunDisponibilidadDel(medico) {}
}

module.exports = Agenda;
