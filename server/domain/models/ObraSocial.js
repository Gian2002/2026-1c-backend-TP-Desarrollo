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

  get id() {
    return this.#id;
  }

  actualizar(data) {
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.planes !== undefined) this.#planes = data.planes;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      planes: this.#planes
    };
  }
}

export default ObraSocial;
