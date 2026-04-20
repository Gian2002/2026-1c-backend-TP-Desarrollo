import { Especialidad } from './Especialidad.js';

export class CoberturaEspecialidad {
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
}