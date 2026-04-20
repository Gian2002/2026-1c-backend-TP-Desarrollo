const { Practica } = require('./Practica');

class CoberturaPractica {
  
  #practica;
  #nivel;

  /**
   * @param {Practica} practica
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(practica, nivel) {
    /** @type {Practica} */
    this.#practica = practica;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
  }
}

module.exports = CoberturaPractica;
module.exports.CoberturaPractica = CoberturaPractica;