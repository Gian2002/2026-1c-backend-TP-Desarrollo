const { CoberturaEspecialidad } = require('./CoberturaEspecialidad');
const { CoberturaPractica } = require('./CoberturaPractica');

class Plan {
  /**
   * @param {string} id
   * @param {string} nombre
   * @param {CoberturaEspecialidad[]} coberturasEspecialidad
   * @param {CoberturaPractica[]} coberturasPractica
   */
  constructor(id, nombre, coberturasEspecialidad = [], coberturasPractica = []) {
    /** @type {string} */
    this.id = id;
    /** @type {string} */
    this.nombre = nombre;
    /** @type {CoberturaEspecialidad[]} */
    this.coberturasEspecialidad = coberturasEspecialidad;
    /** @type {CoberturaPractica[]} */
    this.coberturasPractica = coberturasPractica;
  }

  /**
   * @param {import('./Especialidad')} especialidad
   * @returns {string} NivelCobertura
   */
  obtenerCobertura(especialidad) {}

  /**
   * @param {import('./Practica')} practica
   * @returns {string} NivelCobertura
   */
  obtenerCoberturaP(practica) {}
}

module.exports = Plan;
