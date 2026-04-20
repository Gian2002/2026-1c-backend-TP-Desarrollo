import Especialidad from './Especialidad.js';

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

export default CoberturaEspecialidad;