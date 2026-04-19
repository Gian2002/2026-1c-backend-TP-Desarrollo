const Usuario = require('./Usuario');

class Paciente {
  /**
   * @param {string} id
   * @param {Usuario} usuario
   * @param {string} nombre
   * @param {string} dni
   * @param {Date} fechaNacimiento
   * @param {import('./ObraSocial')} obraSocial
   * @param {import('./Plan')} plan
   */
  constructor(id, usuario, nombre, dni, fechaNacimiento, obraSocial, plan) {
    /** @type {string} */
    this.id = id;
    /** @type {Usuario} */
    this.usuario = usuario;
    /** @type {string} */
    this.nombre = nombre;
    /** @type {string} */
    this.dni = dni;
    /** @type {Date} */
    this.fechaNacimiento = fechaNacimiento;
    /** @type {import('./ObraSocial')} */
    this.obraSocial = obraSocial;
    /** @type {import('./Plan')} */
    this.plan = plan;
    /** @type {import('./CambioEstadoTurno')[]} */
    this.historialEstados = [];
  }
}

module.exports = Paciente;
