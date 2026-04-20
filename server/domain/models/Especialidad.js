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
}

export default Especialidad;
