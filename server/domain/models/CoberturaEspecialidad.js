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

  
  toJSON() {
    return {
      especialidad: this.#especialidad,
      nivel: this.#nivel
    };
  }
  get especialidad() {
    return this.#especialidad;
  }

  set especialidad(especialidad) {
    this.#especialidad = especialidad;
  }

  get nivel() {
    return this.#nivel;
  }

  set nivel(nivel) {
    this.#nivel = nivel;
  }

}

export default CoberturaEspecialidad;