import Practica from './Practica.js';
import { NivelCobertura } from '../enums/Enums.js';

class CoberturaPractica {

  #practica;
  #nivel;
  #porcentajeCobertura;

  /**
   * @param {Practica} practica
   * @param {string} nivel - NivelCobertura enum value
   * @param {number|null} porcentajeCobertura - 0-100, requerido solo si nivel === PARCIAL
   */
  constructor(practica, nivel, porcentajeCobertura = null) {
    /** @type {Practica} */
    this.#practica = practica;
    /** @type {string} NivelCobertura */
    this.#nivel = nivel;
    /** @type {number|null} */
    this.#porcentajeCobertura = CoberturaPractica.normalizarPorcentaje(nivel, porcentajeCobertura);
  }

  static normalizarPorcentaje(nivel, porcentaje) {
    if (nivel === NivelCobertura.TOTAL) return 100;
    if (nivel === NivelCobertura.NO_CUBIERTA) return 0;
    return porcentaje;
  }

  toJSON() {
    return {
      practica: this.#practica,
      nivel: this.#nivel,
      porcentajeCobertura: this.#porcentajeCobertura
    };
  }

  actualizar(data) {
    if (data.practica !== undefined) this.#practica = data.practica;
    if (data.nivel !== undefined) this.#nivel = data.nivel;
    if (data.porcentajeCobertura !== undefined) this.#porcentajeCobertura = data.porcentajeCobertura;
    this.#porcentajeCobertura = CoberturaPractica.normalizarPorcentaje(this.#nivel, this.#porcentajeCobertura);
  }

  get practica() {
    return this.#practica;
  }

  get idPractica() {
    return this.#practica?.id;
  }

  get nivel() {
    return this.#nivel;
  }

  get porcentajeCobertura() {
    return this.#porcentajeCobertura;
  }
}

export default CoberturaPractica;
