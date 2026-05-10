import { DiaSemana } from '../enums/Enums.js';

class DisponibilidadHoraria {
  
  #diaSemana;
  #horaDesde;
  #horaHasta;

  /**
   * @param {string} diaSemana - DiaSemana enum value
   * @param {string} horaDesde
   * @param {string} horaHasta
   */
  constructor(diaSemana, horaDesde, horaHasta) {
    /** @type {string} DiaSemana */
    this.#diaSemana = diaSemana;
    /** @type {string} */
    this.#horaDesde = horaDesde;
    /** @type {string} */
    this.#horaHasta = horaHasta;
  }

  actualizar(data) {
    if (data.diaSemana !== undefined) this.#diaSemana = data.diaSemana;
    if (data.horaDesde !== undefined) this.#horaDesde = data.horaDesde;
    if (data.horaHasta !== undefined) this.#horaHasta = data.horaHasta;
  }

  toJSON() {
    return {
      diaSemana: this.#diaSemana,
      horaDesde: this.#horaDesde,
      horaHasta: this.#horaHasta
    };
  }
}

export default DisponibilidadHoraria;
