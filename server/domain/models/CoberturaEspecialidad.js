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

  actualizar(data) {
    if (data.especialidad !== undefined) this.#especialidad = data.especialidad;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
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

  get idEspecialidad() {
    return this.#especialidad?.id;
  }

  get nivel() {
    return this.#nivel;
  }
}

export default CoberturaEspecialidad;
