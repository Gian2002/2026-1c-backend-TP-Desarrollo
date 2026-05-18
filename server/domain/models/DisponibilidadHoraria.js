import { DiaSemana } from '../enums/Enums.js';

class DisponibilidadHoraria {

  #diaSemana;
  #horaDesde;
  #horaHasta;
  #sede;
  #especialidad;
  #practica;

  /**
   * @param {number} diaSemana - DiaSemana enum value (number)
   * @param {string} horaDesde
   * @param {string} horaHasta
   * @param {Sede} sede
   * @param {Especialidad} [especialidad] - mutuamente excluyente con practica
   * @param {Practica} [practica] - mutuamente excluyente con especialidad
   */
  constructor(diaSemana, horaDesde, horaHasta, sede = null, especialidad = null, practica = null) {
    /** @type {number} DiaSemana */
    this.#diaSemana = diaSemana;
    /** @type {string} */
    this.#horaDesde = horaDesde;
    /** @type {string} */
    this.#horaHasta = horaHasta;
    /** @type {Sede} */
    this.#sede = sede;
    /** @type {Especialidad} */
    this.#especialidad = especialidad;
    /** @type {Practica} */
    this.#practica = practica;
  }

  get diaSemana() { return this.#diaSemana; }

  get horaDesde() { return this.#horaDesde; }

  get horaHasta() { return this.#horaHasta; }

  get sede() { return this.#sede; }

  get especialidad() { return this.#especialidad; }

  get practica() { return this.#practica; }

  actualizar(data) {
    if (data.diaSemana !== undefined) this.#diaSemana = data.diaSemana;
    if (data.horaDesde !== undefined) this.#horaDesde = data.horaDesde;
    if (data.horaHasta !== undefined) this.#horaHasta = data.horaHasta;
    if (data.sede !== undefined) this.#sede = data.sede;
    if (data.especialidad !== undefined) this.#especialidad = data.especialidad;
    if (data.practica !== undefined) this.#practica = data.practica;
  }

  toJSON() {
    return {
      diaSemana: Object.keys(DiaSemana).find(k => DiaSemana[k] === this.#diaSemana),
      horaDesde: this.#horaDesde,
      horaHasta: this.#horaHasta,
      sede: this.#sede,
      especialidad: this.#especialidad,
      practica: this.#practica
    };
  }
}

export default DisponibilidadHoraria;
