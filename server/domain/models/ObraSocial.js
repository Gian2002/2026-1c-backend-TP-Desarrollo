import { Plan } from './Plan.js';

export class ObraSocial {
  /**
   * @param {string} id
   * @param {string} nombre
   * @param {Plan[]} planes
   */
  constructor(id, nombre, planes = []) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {Plan[]} */
    this.#planes = planes;
  }
}
