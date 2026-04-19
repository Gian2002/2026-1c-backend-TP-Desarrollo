const { DiaSemana } = require('../enums');

class DisponibilidadHoraria {
  /**
   * @param {string} diaSemana - DiaSemana enum value
   * @param {string} horaDesde
   * @param {string} horaHasta
   */
  constructor(diaSemana, horaDesde, horaHasta) {
    /** @type {string} DiaSemana */
    this.diaSemana = diaSemana;
    /** @type {string} */
    this.horaDesde = horaDesde;
    /** @type {string} */
    this.horaHasta = horaHasta;
  }
}

module.exports = DisponibilidadHoraria;
