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

  get id() {return this.#id;}

  get nombre() {return this.#nombre;}

  actualizar(data) {
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.direccion !== undefined) this.#direccion = data.direccion;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      direccion: this.#direccion
    };
  }
}

export default Sede;
