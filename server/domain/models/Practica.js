class Practica {
  
  #id;
  #codigo;
  #nombre;
  #duracionTurnoEnMins;
  #costo;

  /**
   * @param {string} id
   * @param {string} codigo
   * @param {string} nombre
   * @param {number} duracionTurnoEnMins
   * @param {number} costo
   */
  constructor(id, codigo, nombre, duracionTurnoEnMins, costo) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#codigo = codigo;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {number} */
    this.#duracionTurnoEnMins = duracionTurnoEnMins;
    /** @type {number} */
    this.#costo = costo;
  }
}

module.exports = Practica;
module.exports.Practica = Practica;