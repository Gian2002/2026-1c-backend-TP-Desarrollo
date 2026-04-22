import Practica from './Practica.js';

class CoberturaPractica {
  
  #idPractica;
  #nivel;

  /**
   * @param {string} idPractica
   * @param {string} nivel - NivelCobertura enum value
   */
  constructor(idPractica, nivel) {
    /** @type {string} */
    this.#idPractica = idPractica;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
  }

  toJSON() {
    return {
      practicaID: this.#idPractica,
      nivel: this.#nivel
    };
  }

  actualizar(data) {
    if (data.idPractica !== undefined) this.#idPractica = data.idPractica;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
  }
  
  get idPractica() {
    return this.#idPractica;
  }

  // set practica(practica) {
  //   this.#practica = practica;
  // }

  // get nivel() {
  //   return this.#nivel;
  // }

  // set nivel(nivel) {
  //   this.#nivel = nivel;
  // }
}

export default CoberturaPractica;