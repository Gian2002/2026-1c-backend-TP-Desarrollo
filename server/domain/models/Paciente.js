import { Usuario } from './Usuario.js';
import { ObraSocial } from './ObraSocial.js';
import { Plan } from './Plan.js';
import { CambioEstadoTurno } from './CambioEstadoTurno.js';
export class Paciente {
  /**
   * @param {string} id
   * @param {Usuario} usuario
   * @param {string} nombre
   * @param {string} dni
   * @param {Date} fechaNacimiento
   * @param {ObraSocial} obraSocial
   * @param {Plan} plan
   */
  constructor(id, usuario, nombre, dni, fechaNacimiento, obraSocial, plan) {
    /** @type {string} */
    this.#id = id;
    /** @type {Usuario} */
    this.#usuario = usuario;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {string} */
    this.#dni = dni;
    /** @type {Date} */
    this.#fechaNacimiento = fechaNacimiento;
    /** @type {ObraSocial} */
    this.#obraSocial = obraSocial;
    /** @type {Plan} */
    this.#plan = plan;
    /** @type {CambioEstadoTurno[]} */
    this.#historialEstados = [];
  }
}
