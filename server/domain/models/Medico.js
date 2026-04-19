const Usuario = require('./Usuario');

class Medico {
  /**
   * @param {string} id
   * @param {Usuario} usuario
   * @param {string} matricula
   * @param {string} nombre
   * @param {import('./Especialidad')[]} especialidades
   * @param {import('./Practica')[]} practicas
   * @param {import('./Sede')[]} sedes
   * @param {import('./DisponibilidadHoraria')[]} disponibilidades
   */
  constructor(id, usuario, matricula, nombre, especialidades = [], practicas = [], sedes = [], disponibilidades = []) {
    /** @type {string} */
    this.id = id;
    /** @type {Usuario} */
    this.usuario = usuario;
    /** @type {string} */
    this.matricula = matricula;
    /** @type {string} */
    this.nombre = nombre;
    /** @type {import('./Especialidad')[]} */
    this.especialidades = especialidades;
    /** @type {import('./Practica')[]} */
    this.practicas = practicas;
    /** @type {import('./Sede')[]} */
    this.sedes = sedes;
    /** @type {import('./DisponibilidadHoraria')[]} */
    this.disponibilidades = disponibilidades;
  }

  /**
   * @param {import('./DisponibilidadHoraria')} disponibilidad
   * @returns {void}
   */

  definirDisponibilidad(disponibilidad) {
    
  }
}

module.exports = Medico;
