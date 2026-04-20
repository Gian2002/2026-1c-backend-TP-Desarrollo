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
}

export default Plan;
