class CoberturaEspecialidad {
  /**
   * @param {import('./Especialidad')} especialidad
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(especialidad, nivel) {
    /** @type {import('./Especialidad')} */
    this.especialidad = especialidad;
    /** @type {string} NivelCobertura */
    this.nivel = nivel;
  }
}

module.exports = { CoberturaEspecialidad };