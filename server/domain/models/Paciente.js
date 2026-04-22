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
   * @param {Usuario} usuario - id
   * @param {string} nombre
   * @param {string} dni
   * @param {Date} fechaNacimiento
   * @param {ObraSocial} obraSocial - id
   * @param {Plan} plan - id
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

  actualizar(data) {
    if (data.usuario !== undefined) this.#usuario = data.usuario;
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.dni !== undefined) this.#dni = data.dni;
    if (data.fechaNacimiento !== undefined) this.#fechaNacimiento = data.fechaNacimiento;
    if (data.obraSocial !== undefined) this.#obraSocial = data.obraSocial;
    if (data.plan !== undefined) this.#plan = data.plan;
    if (data.historialEstados !== undefined) this.#historialEstados = data.historialEstados;
  }

  // no se si se usa
  // get dni() {
  //   return this.#dni; 
  // }
}

export default Paciente;
