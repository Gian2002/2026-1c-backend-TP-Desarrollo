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
    this.id = id;
    this.nombre = nombre;

    //puede ser null
    this.coberturasEspecialidad = coberturasEspecialidad;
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
