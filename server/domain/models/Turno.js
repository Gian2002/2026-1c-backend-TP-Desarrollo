import Medico from './Medico.js';
import Paciente from './Paciente.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import CambioEstadoTurno from './CambioEstadoTurno.js';
import { EstadoTurno } from '../enums/Enums.js';

import {
  ErrorTurnoEstadoInvalido
} from '../../errors/turnoErrors.js';


class Turno {

  #id;
  #medico;
  #paciente;
  #fechaHora;
  #practica;
  #especialidad;
  #estado;
  #sede;
  #historialEstados;
  #costo;

  static numId = 1;

  /**
   * @param {Medico} medico - id
   * @param {Paciente} paciente - id
   * @param {Date} fechaHora
   * @param {Practica} practica - id (puede ser null si el turno es por especialidad)
   * @param {string} estado - EstadoTurno enum value
   * @param {Sede} sede - id
   * @param {number} costo
   * @param {Especialidad} [especialidad] - id (puede ser null si el turno es por práctica)
   */
  constructor(medico, paciente, fechaHora, practica, estado, sede, costo, especialidad = null) {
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
    /** @type {Especialidad} */
    this.#especialidad = especialidad;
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

  get id() {
    return this.#id;
  }

  get fechaHora() {
    return this.#fechaHora;
  }

  get medico() {
    return this.#medico;
  }

  get paciente() { return this.#paciente }

  get estado() { return this.#estado }

  get practica() { return this.#practica; }

  get especialidad() { return this.#especialidad; }

  get sede() { return this.#sede; }

  get costo() { return this.#costo; }

  get historialEstados() {
    return this.#historialEstados;
  }

  actualizar(data) {
    if (data.medico !== undefined) this.#medico = data.medico;
    if (data.paciente !== undefined) this.#paciente = data.paciente;
    if (data.fechaHora !== undefined) this.#fechaHora = data.fechaHora;
    if (data.practica !== undefined) this.#practica = data.practica;
    if (data.especialidad !== undefined) this.#especialidad = data.especialidad;
    if (data.estado !== undefined) this.#estado = data.estado;
    if (data.sede !== undefined) this.#sede = data.sede;
    if (data.historialEstados !== undefined) this.#historialEstados = data.historialEstados;
    if (data.costo !== undefined) this.#costo = data.costo;
  }

  toJSON() {
    return {
      id: this.#id,
      medico: this.#medico,
      paciente: this.#paciente,
      fechaHora: this.#fechaHora,
      practica: this.#practica,
      especialidad: this.#especialidad,
      estado: this.#estado,
      sede: this.#sede,
      historialEstados: this.#historialEstados,
      costo: this.#costo
    };
  }

  /**
   * @param {string} nuevoEstado - EstadoTurno enum value
   * @param {Usuario} quien
   * @param {string} motivo
   * @returns {void}
   */

  actualizarEstado(nuevoEstado, quien, motivo) {

    if (!this.puedeCambiarA(nuevoEstado)) {
      throw new ErrorTurnoEstadoInvalido(
        this.#estado,
        nuevoEstado
      );
    }

    this.#estado = nuevoEstado;

    const cambioEstado = new CambioEstadoTurno(
      new Date(),
      nuevoEstado,
      this,
      quien,
      motivo
    );

    this.#historialEstados.push(cambioEstado);

    return cambioEstado;
  }

  puedeCambiarA(nuevoEstado) {

    const transicionesValidas = {
      [EstadoTurno.CONFIRMADO]: [
        EstadoTurno.CANCELADO,
        EstadoTurno.EN_CURSO,
        EstadoTurno.REALIZADO
      ],

      [EstadoTurno.EN_CURSO]: [
        EstadoTurno.REALIZADO,
        EstadoTurno.CANCELADO
      ],

      [EstadoTurno.RESERVADO]: [
        EstadoTurno.CANCELADO,
        EstadoTurno.CONFIRMADO
      ]
    };

    const estadosPermitidos =
      transicionesValidas[this.#estado] ?? [];

    return estadosPermitidos.includes(nuevoEstado);
  }
}

export default Turno;
