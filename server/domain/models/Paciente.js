const { Usuario } = require('./Usuario');
const { ObraSocial } = require('./ObraSocial');
const { Plan } = require('./Plan');
const { CambioEstadoTurno } = require('./CambioEstadoTurno');

class Paciente {
  
  #id;
  #usuario;
  #nombre;
  #dni;
  #fechaNacimiento;
  #obraSocial;
  #plan;
  #historialEstados;

  /**
   * @param {string} id
   * @param {Usuario} usuario
   * @param {string} nombre
   * @param {string} dni
   * @param {Date} fechaNacimiento
   * @param {ObraSocial} obraSocial
   * @param {Plan} plan
   */

  constructor(id, usuario, nombre, dni, fechaNacimiento, obraSocial, plan, historialEstados) {
    this.#id = id;
    this.#nombre = nombre;
    this.#dni = dni;
    this.#fechaNacimiento = fechaNacimiento;
    
    //puede ser null
    this.#obraSocial = obraSocial;
    this.#plan = plan;
    this.#usuario = usuario;
    this.#historialEstados = historialEstados;
  }
}

module.exports = Paciente;
module.exports.Paciente = Paciente;
