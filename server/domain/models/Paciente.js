import Usuario from './Usuario.js';
import ObraSocial from './ObraSocial.js';
import Plan from './Plan.js';

class Paciente {
  
  #id;
  #usuario;
  #nombre;
  #dni;
  #fechaNacimiento;
  #obraSocial;
  #plan;
  #historialEstados;

  static numId = 1;

  /**
   * @param {Usuario} usuario
   * @param {string} nombre
   * @param {string} dni
   * @param {Date} fechaNacimiento
   * @param {ObraSocial} obraSocial
   * @param {Plan} plan
   */

  constructor(usuario, nombre, dni, fechaNacimiento, obraSocial, plan, historialEstados) {
    this.#id = String(Paciente.numId);
    this.#nombre = nombre;
    this.#dni = dni;
    this.#fechaNacimiento = fechaNacimiento;
    
    //puede ser null
    this.#obraSocial = obraSocial;
    this.#plan = plan;
    this.#usuario = usuario;
    this.#historialEstados = historialEstados;

    Paciente.numId++;
  }

  toJSON() {
    return {
      id: this.#id,
      usuario: this.#usuario,
      nombre: this.#nombre,
      dni: this.#dni,
      fechaNacimiento: this.#fechaNacimiento,
      obraSocial: this.#obraSocial,
      plan: this.#plan,
      historialEstados: this.#historialEstados
    };
  }

  get id() {
    return this.#id;
  }

  // no se si se usa
  get dni() {
    return this.#dni; 
  }
}

export default Paciente;
