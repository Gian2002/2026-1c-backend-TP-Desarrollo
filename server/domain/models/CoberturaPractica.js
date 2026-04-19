class CoberturaPractica {
  /**
   * @param {import('./Practica')} practica
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(practica, nivel) {
    /** @type {import('./Practica')} */
    this.practica = practica;
    /** @type {string} NivelCobertura */
    this.nivel = nivel;
  }
}

module.exports = { CoberturaPractica };