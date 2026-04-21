import Especialidad from './Especialidad.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import DisponibilidadHoraria from './DisponibilidadHoraria.js';

class Medico {
  
  #id;
  #usuario;
  #matricula;
  #nombre;
  #especialidades;
  #practicas;
  #sedes;
  #disponibilidades;

  static numId = 1;

  /**
   * @param {Usuario} usuario
   * @param {string} matricula
   * @param {string} nombre
   * @param {Especialidad[]} especialidades
   * @param {Practica[]} practicas
   * @param {Sede[]} sedes
   * @param {DisponibilidadHoraria[]} disponibilidades
   */
  constructor(usuario, matricula, nombre, especialidades = [], practicas = [], sedes = [], disponibilidades = []) {
    /** @type {string} */
    this.#id = String(Medico.numId);
    /** @type {Usuario} */
    this.#usuario = usuario;
    /** @type {string} */
    this.#matricula = matricula;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {Especialidad[]} */
    this.#especialidades = especialidades;
    /** @type {Practica[]} */
    this.#practicas = practicas;
    /** @type {Sede[]} */
    this.#sedes = sedes;
    /** @type {DisponibilidadHoraria[]} */
    this.#disponibilidades = disponibilidades;

    Medico.numId++;
  }

  get id() {
    return this.#id;
  }

  actualizar(data) {
    if (data.usuario !== undefined) this.#usuario = data.usuario;
    if (data.matricula !== undefined) this.#matricula = data.matricula;
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.especialidades !== undefined) this.#especialidades = data.especialidades;
    if (data.practicas !== undefined) this.#practicas = data.practicas;
    if (data.sedes !== undefined) this.#sedes = data.sedes;
    if (data.disponibilidades !== undefined) this.#disponibilidades = data.disponibilidades;
  }

  toJSON() {
    return {
      id: this.#id,
      usuario: this.#usuario,
      matricula: this.#matricula,
      nombre: this.#nombre,
      especialidades: this.#especialidades,
      practicas: this.#practicas,
      sedes: this.#sedes,
      disponibilidades: this.#disponibilidades
    };
  }

  /**
   * @param {DisponibilidadHoraria} disponibilidad
   * @returns {void}
   */

  definirDisponibilidad(disponibilidad) {}
  
}

export default Medico;
