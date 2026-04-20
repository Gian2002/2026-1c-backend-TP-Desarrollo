import Plan from './Plan.js';

class ObraSocial {
  
  #id;
  #nombre;
  #planes;

  static numId = 1;

  /**
   * @param {string} nombre
   * @param {Plan[]} planes
   */
  constructor(nombre, planes = []) {
    /** @type {string} */
    this.#id = String(ObraSocial.numId);
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {Plan[]} */
    this.#planes = planes;

    ObraSocial.numId++;
  }
}

export default ObraSocial;
