import Practica from './Practica.js';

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

  toJSON() {
    return {
      practica: this.#practica,
      nivel: this.#nivel
    };
  }
  
  get practica() {
    return this.#practica;
  }

  set practica(practica) {
    this.#practica = practica;
  }

  get nivel() {
    return this.#nivel;
  }

  set nivel(nivel) {
    this.#nivel = nivel;
  }
}

export default CoberturaPractica;