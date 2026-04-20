import Medico from './Medico.js';
import Paciente from './Paciente.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import CambioEstadoTurno from './CambioEstadoTurno.js';

class Turno {
  
  #id;
  #medico;
  #paciente;
  #fechaHora;
  #practica;
  #estado;
  #sede;
  #historialEstados;
  #costo;

  static numId = 1;

  /**
   * @param {Medico} medico
   * @param {Paciente} paciente
   * @param {Date} fechaHora
   * @param {Practica} practica
   * @param {string} estado - EstadoTurno enum value
   * @param {Sede} sede
   * @param {number} costo
   */
  constructor(medico, paciente, fechaHora, practica, estado, sede, costo) {
    /** @type {string} */
    this.#id = String(Turno.numId);
    /** @type {Medico} */
    this.#medico = medico;
    /** @type {Paciente} */
    this.#paciente = paciente;
    /** @type {Date} */
    this.#fechaHora = fechaHora;
    /** @type {Practica} */
    this.#practica = practica;
    /** @type {string} EstadoTurno */
    this.#estado = estado;
    /** @type {Sede} */
    this.#sede = sede;
    /** @type {CambioEstadoTurno[]} */
    this.#historialEstados = [];
    /** @type {number} */
    this.#costo = costo;

    Turno.numId++;
  }

  /**
   * @param {string} nuevoEstado - EstadoTurno enum value
   * @param {Usuario} quien
   * @param {string} motivo
   * @returns {void}
   */
  actualizarEstado(nuevoEstado, quien, motivo) {}
}

export default Turno;
