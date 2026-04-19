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

  constructor(usuario, nombre, dni, fechaNacimiento, obraSocial, plan, historialEstados) {
    this.usuario = usuario;
    this.nombre = nombre;
    this.dni = dni;
    this.fechaNacimiento = fechaNacimiento;
    this.obraSocial = obraSocial;
    this.plan = plan;

    //puede ser null
    this.historialEstados = historialEstados ?? [];
  }

validarDNI(dni) {
    if (!/^\d{8}$/.test(dni)){
      throw new UnprocessableEntityError("La longitud del DNI no es la correcta");
    }
}}

module.exports = Paciente;
