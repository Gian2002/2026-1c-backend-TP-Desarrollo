class Sede {
  
  #id;
  #nombre;
  #direccion;

  /**
   * @param {string} id
   * @param {string} nombre
   * @param {string} direccion
   */
  constructor(id, nombre, direccion) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {string} */
    this.#direccion = direccion;
  }
}

module.exports = Sede;
module.exports.Sede = Sede;
