import Especialidad from './Especialidad.js';
import { NivelCobertura } from '../enums/Enums.js';

class CoberturaEspecialidad {

  #especialidad;
  #nivel;
  #porcentajeCobertura;

  /**
   * @param {Especialidad} especialidad
   * @param {string} nivel - NivelCobertura enum value
   * @param {number|null} porcentajeCobertura - 0-100, requerido solo si nivel === PARCIAL
   */
  constructor(especialidad, nivel, porcentajeCobertura = null) {
    /** @type {Especialidad} */
    this.#especialidad = especialidad;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
    /** @type {number|null} */
    this.#porcentajeCobertura = CoberturaEspecialidad.normalizarPorcentaje(nivel, porcentajeCobertura);
  }

  static normalizarPorcentaje(nivel, porcentaje) {
    if (nivel === NivelCobertura.TOTAL) return 100;
    if (nivel === NivelCobertura.NO_CUBIERTA) return 0;
    return porcentaje;
  }

  actualizar(data) {
    if (data.especialidad !== undefined) this.#especialidad = data.especialidad;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
    if (data.porcentajeCobertura !== undefined) this.#porcentajeCobertura = data.porcentajeCobertura;
    this.#porcentajeCobertura = CoberturaEspecialidad.normalizarPorcentaje(this.#nivel, this.#porcentajeCobertura);
  }

  toJSON() {
    return {
      especialidad: this.#especialidad,
      nivel: this.#nivel,
      porcentajeCobertura: this.#porcentajeCobertura
    };
  }

  get especialidad() {
    return this.#especialidad;
  }

  get idEspecialidad() {
    return this.#especialidad?.id;
  }

  get nivel() {
    return this.#nivel;
  }

  get porcentajeCobertura() {
    return this.#porcentajeCobertura;
  }
}

export default CoberturaEspecialidad;
