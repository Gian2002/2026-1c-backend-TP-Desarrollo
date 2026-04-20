import { Practica } from './Practica.js';

export class CoberturaPractica {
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