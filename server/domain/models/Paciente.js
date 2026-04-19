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

  constructor(id, usuario, nombre, dni, fechaNacimiento, obraSocial, plan, historialEstados) {
    this.id = id;
    this.nombre = nombre;
    this.dni = dni;
    this.fechaNacimiento = fechaNacimiento;
    
    //puede ser null
    this.obraSocial = obraSocial;
    this.plan = plan;
    this.usuario = usuario;
  }


validarDNI(dni) {
    if (!/^\d{8}$/.test(dni)){
      throw new UnprocessableEntityError("La longitud del DNI no es la correcta");
    }
}}

module.exports = Paciente;
