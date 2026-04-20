import planErrors from '../../errors/planErrors.js';
import CoberturaEspecialidad from './CoberturaEspecialidad.js';
import CoberturaPractica from './CoberturaPractica.js';

class Plan {
  
  #id;
  #nombre;
  #coberturasEspecialidad;
  #coberturasPractica;

  /**
   * @param {string} id
   * @param {string} nombre
   * @param {CoberturaEspecialidad[]} coberturasEspecialidad
   * @param {CoberturaPractica[]} coberturasPractica
   */
  constructor(id, nombre, coberturasEspecialidad = [], coberturasPractica = []) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {CoberturaEspecialidad[]} */
    this.#coberturasEspecialidad = coberturasEspecialidad;
    /** @type {CoberturaPractica[]} */
    this.#coberturasPractica = coberturasPractica;
  }

  /**
   * @param {Especialidad} especialidad
   * @returns {string} NivelCobertura
   */
  obtenerCobertura(especialidad) {}

  /**
   * @param {Practica} practica
   * @returns {string} NivelCobertura
   */
  obtenerCoberturaP(practica) {}

  toJSON() {
    return {
      id: this.#id,
      nombre: this.#nombre,
      coberturasEspecialidad: this.#coberturasEspecialidad,
      coberturasPractica: this.#coberturasPractica
    };
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(nombre) {
    this.#nombre = nombre;
  }

  get coberturasEspecialidad() {
    return this.#coberturasEspecialidad;
  }

  set coberturasEspecialidad(coberturasEspecialidad) {
    this.#coberturasEspecialidad = coberturasEspecialidad;
  }

  get coberturasPractica() {
    return this.#coberturasPractica;
  }

  set coberturasPractica(coberturasPractica) {
    this.#coberturasPractica = coberturasPractica;
  }
  
}

export default Plan;