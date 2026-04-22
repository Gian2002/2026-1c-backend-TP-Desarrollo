import Plan from './Plan.js';

class ObraSocial {
  
  #id;
  #nombre;
  #planes;

  static numId = 1;

  /**
   * @param {string} nombre
   * @param {Plan[]} planes - id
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

  get id() {
    return this.#id;
  }

  actualizar(data) {
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.planes !== undefined) this.#planes = data.planes;
  }
}

export default ObraSocial;
