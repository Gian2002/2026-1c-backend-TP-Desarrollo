class Especialidad {

  #id;
  #nombre;
  #duracionTurnoEnMins;
  #costoConsulta;

  static numId = 1;

  /**
   * @param {string} nombre
   * @param {number} duracionTurnoEnMins
   * @param {number} costoConsulta
   */
  constructor(nombre, duracionTurnoEnMins, costoConsulta) {
    /** @type {string} */
    this.#id = String(Especialidad.numId);
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {number} */
    this.#duracionTurnoEnMins = duracionTurnoEnMins;
    /** @type {number} */
    this.#costoConsulta = costoConsulta;

    Especialidad.numId++;
  }

  get id() { return this.#id; }

  get nombre() { return this.#nombre; }

  get duracionTurnoEnMins() { return this.#duracionTurnoEnMins; }

  get costoConsulta() { return this.#costoConsulta; }

  actualizar(data) {
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.duracionTurnoEnMins !== undefined) this.#duracionTurnoEnMins = data.duracionTurnoEnMins;
    if (data.costoConsulta !== undefined) this.#costoConsulta = data.costoConsulta;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      duracionTurnoEnMins: this.#duracionTurnoEnMins,
      costoConsulta: this.#costoConsulta
    };
  }
}

export default Especialidad;
