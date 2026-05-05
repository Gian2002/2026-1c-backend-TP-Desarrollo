import { DiaSemana } from '../enums/Enums.js';

class DisponibilidadHoraria {

  #diaSemana;
  #horaDesde;
  #horaHasta;

  /**
   * @param {number} diaSemana - DiaSemana enum value (number)
   * @param {string} horaDesde
   * @param {string} horaHasta
   */
  constructor(diaSemana, horaDesde, horaHasta) {
    /** @type {number} DiaSemana */
    this.#diaSemana = diaSemana;
    /** @type {string} */
    this.#horaDesde = horaDesde;
    /** @type {string} */
    this.#horaHasta = horaHasta;
  }

  get diaSemana() { return this.#diaSemana; }

  get horaDesde() { return this.#horaDesde; }

  get horaHasta() { return this.#horaHasta; }

  actualizar(data) {
    if (data.diaSemana !== undefined) this.#diaSemana = data.diaSemana;
    if (data.horaDesde !== undefined) this.#horaDesde = data.horaDesde;
    if (data.horaHasta !== undefined) this.#horaHasta = data.horaHasta;
  }

  toJSON() {
    return {
      diaSemana: Object.keys(DiaSemana).find(k => DiaSemana[k] === this.#diaSemana),
      horaDesde: this.#horaDesde,
      horaHasta: this.#horaHasta
    };
  }
}

export default DisponibilidadHoraria;
