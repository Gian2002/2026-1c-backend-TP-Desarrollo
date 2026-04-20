const { Turno } = require('../models/Turno');
const { Especialidad } = require('../models/Especialidad');
const { Practica } = require('../models/Practica');
const { Medico } = require('../models/Medico');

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

module.exports = Agenda;
module.exports.Agenda = Agenda;
