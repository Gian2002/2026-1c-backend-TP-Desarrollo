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

  actualizar(data) {
    if (data.practica !== undefined) this.#practica = data.practica;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
  }

  get practica() {
    return this.#practica;
  }

  get idPractica() {
    return this.#practica?.id;
  }

  get nivel() {
    return this.#nivel;
  }
}

export default CoberturaPractica;
