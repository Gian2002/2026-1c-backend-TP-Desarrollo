const { Especialidad } = require('./Especialidad');

class CoberturaEspecialidad {
  
  #especialidad;
  #nivel;

  /**
   * @param {Especialidad} especialidad
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(especialidad, nivel) {
    /** @type {Especialidad} */
    this.#especialidad = especialidad;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
  }
}

module.exports = CoberturaEspecialidad;
module.exports.CoberturaEspecialidad = CoberturaEspecialidad;