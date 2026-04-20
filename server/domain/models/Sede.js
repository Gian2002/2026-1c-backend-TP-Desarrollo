class Sede {
  
  #id;
  #nombre;
  #direccion;

  static numId = 1;

  /**
   * @param {string} nombre
   * @param {string} direccion
   */
  constructor(nombre, direccion) {
    /** @type {string} */
    this.#id = String(Sede.numId);
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {string} */
    this.#direccion = direccion;

    Sede.numId++;
  }
}

export default Sede;
