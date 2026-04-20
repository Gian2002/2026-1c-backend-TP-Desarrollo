import Plan from './Plan.js';

class ObraSocial {
  
  #id;
  #nombre;
  #planes;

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

export default ObraSocial;
