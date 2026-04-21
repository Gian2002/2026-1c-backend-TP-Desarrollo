class Especialidad {
  
  #id;
  #nombre;
  #duracionTurnoEnMins;
  #costoConsulta;

  /**
   * @param {string} id
   * @param {string} nombre
   * @param {number} duracionTurnoEnMins
   * @param {number} costoConsulta
   */
  constructor(id, nombre, duracionTurnoEnMins, costoConsulta) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {number} */
    this.#duracionTurnoEnMins = duracionTurnoEnMins;
    /** @type {number} */
    this.#costoConsulta = costoConsulta;
  }

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      duracionTurnoEnMins: this.#duracionTurnoEnMins,
      costo: this.#costoConsulta
    };
  }

  get id() {
    return this.#id;
  }

}

export default Especialidad;
