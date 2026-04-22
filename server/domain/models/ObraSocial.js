import Plan from './Plan.js';

class ObraSocial {
  
  #id;
  #nombre;
  #planes;

  static numId = 1;

  constructor(nombre, planes = []) {
    this.#id = String(ObraSocial.numId);
    this.#nombre = nombre;
    this.#planes = planes;

    ObraSocial.numId++;
  }


//GETTERS
  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  get planes() {
    return this.#planes;
  }


//SETTERS
  set nombre(value) {
    this.#nombre = value;
  }

  set planes(value) {
    this.#planes = value;
  }

  agregarPlan(plan) {
    if (!(plan instanceof Plan)) {
      throw new Error("El plan debe ser una instancia de Plan");
    }

    this.#planes.push(plan);
  }

  eliminarPlan(planId) {
    this.#planes = this.#planes.filter(
      p => String(p.id) !== String(planId)
    );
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