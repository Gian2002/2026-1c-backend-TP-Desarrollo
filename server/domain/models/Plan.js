import planErrors from '../../errors/planErrors.js';
import CoberturaEspecialidad from './CoberturaEspecialidad.js';
import CoberturaPractica from './CoberturaPractica.js';
import { NivelCobertura } from '../enums/Enums.js';

class Plan {

  #id;
  #nombre;
  #coberturasEspecialidad;
  #coberturasPractica;

  static numId = 1;

  /**
   * @param {string} nombre
   * @param {CoberturaEspecialidad[]} coberturasEspecialidad
   * @param {CoberturaPractica[]} coberturasPractica
   */
  constructor(nombre, coberturasEspecialidad = [], coberturasPractica = []) {
    /** @type {string} */
    this.#id = String(Plan.numId);
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {CoberturaEspecialidad[]} */
    this.#coberturasEspecialidad = coberturasEspecialidad;
    /** @type {CoberturaPractica[]} */
    this.#coberturasPractica = coberturasPractica;

    Plan.numId++;
  }

  /**
   * @param {Especialidad} especialidad
   * @returns {{ nivel: string, porcentajeCobertura: number }}
   */
  obtenerCobertura(especialidad) {
    const cobertura = this.#coberturasEspecialidad.find(
      c => String(c.idEspecialidad ?? c.especialidad?.id) === String(especialidad?.id)
    );

    if (!cobertura) {
      return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
    }

    return { nivel: cobertura.nivel, porcentajeCobertura: cobertura.porcentajeCobertura ?? 0 };
  }

  /**
   * @param {Practica} practica
   * @returns {{ nivel: string, porcentajeCobertura: number }}
   */
  obtenerCoberturaP(practica) {
    const cobertura = this.#coberturasPractica.find(
      c => String(c.idPractica ?? c.practica?.id) === String(practica?.id)
    );

    if (!cobertura) {
      return { nivel: NivelCobertura.NO_CUBIERTA, porcentajeCobertura: 0 };
    }

    return { nivel: cobertura.nivel, porcentajeCobertura: cobertura.porcentajeCobertura ?? 0 };
  }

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

  actualizar(data) {
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.coberturasEspecialidad !== undefined) this.#coberturasEspecialidad = data.coberturasEspecialidad;
    if (data.coberturasPractica !== undefined) this.#coberturasPractica = data.coberturasPractica;
  }

  get coberturasPractica() {
    return this.#coberturasPractica;
  }

  get coberturasEspecialidad() {
    return this.#coberturasEspecialidad;
  }
}

export default Plan;
