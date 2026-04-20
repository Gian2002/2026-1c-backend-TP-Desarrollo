const { Especialidad } = require('./Especialidad');
const { Practica } = require('./Practica');
const { Sede } = require('./Sede');
const { DisponibilidadHoraria } = require('./DisponibilidadHoraria');

class Medico {
  
  #id;
  #usuario;
  #matricula;
  #nombre;
  #especialidades;
  #practicas;
  #sedes;
  #disponibilidades;

  /**
   * @param {string} id
   * @param {Usuario} usuario
   * @param {string} matricula
   * @param {string} nombre
   * @param {Especialidad[]} especialidades
   * @param {Practica[]} practicas
   * @param {Sede[]} sedes
   * @param {DisponibilidadHoraria[]} disponibilidades
   */
  constructor(id, usuario, matricula, nombre, especialidades = [], practicas = [], sedes = [], disponibilidades = []) {
    /** @type {string} */
    this.#id = id;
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
  }

  /**
   * @param {DisponibilidadHoraria} disponibilidad
   * @returns {void}
   */

  definirDisponibilidad(disponibilidad) {}
  
}

module.exports = Medico;
module.exports.Medico = Medico;
