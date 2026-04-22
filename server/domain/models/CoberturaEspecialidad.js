import Especialidad from './Especialidad.js';

class CoberturaEspecialidad {
  
  #idEspecialidad;
  #nivel;

  /**
   * @param {string} idEspecialidad
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(idEspecialidad, nivel) {
    /** @type {string} */
    this.#idEspecialidad = idEspecialidad;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
  }

  actualizar(data) {
    if (data.idEspecialidad !== undefined) this.#idEspecialidad = data.idEspecialidad;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
  }

  toJSON() {
    return {
      especialidadID: this.#idEspecialidad,
      nivel: this.#nivel
    };
  }
}

export default CoberturaEspecialidad;