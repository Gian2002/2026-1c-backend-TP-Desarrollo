class Practica {

  #id;
  #codigo;
  #nombre;
  #duracionTurnoEnMins;
  #costo;

  static numId = 1;

  /**
   * @param {string} codigo
   * @param {string} nombre
   * @param {number} duracionTurnoEnMins
   * @param {number} costo
   */
  constructor(codigo, nombre, duracionTurnoEnMins, costo) {
    /** @type {string} */
    this.#id = String(Practica.numId);
    /** @type {string} */
    this.#codigo = codigo;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {number} */
    this.#duracionTurnoEnMins = duracionTurnoEnMins;
    /** @type {number} */
    this.#costo = costo;

    Practica.numId++;
  }

  toJSON() {
    return {
      id: this.#id,
      codigo: this.#codigo,
      nombre: this.#nombre,
      duracionTurnoEnMins: this.#duracionTurnoEnMins,
      costo: this.#costo
    };
  }

  get id() { return this.#id; }

  get codigo() { return this.#codigo; }

  get nombre() { return this.#nombre; }

  get duracionTurnoEnMins() { return this.#duracionTurnoEnMins; }

  get costo() { return this.#costo; }

  actualizar(data) {
    if (data.codigo !== undefined) this.#codigo = data.codigo;
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.duracionTurnoEnMins !== undefined) this.#duracionTurnoEnMins = data.duracionTurnoEnMins;
    if (data.costo !== undefined) this.#costo = data.costo;
  }
}

export default Practica;
