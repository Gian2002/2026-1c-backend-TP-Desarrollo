import Especialidad from './Especialidad.js';
import Practica from './Practica.js';
import Sede from './Sede.js';
import DisponibilidadHoraria from './DisponibilidadHoraria.js';
import { DiaSemana } from '../enums/Enums.js';

class Medico {
  
  #id;
  #usuario;
  #matricula;
  #nombre;
  #especialidades;
  #practicas;
  #sedes;
  #disponibilidades;

  static numId = 1;

  /**
   * @param {Usuario} usuario
   * @param {string} matricula
   * @param {string} nombre
   * @param {Especialidad[]} especialidades - id
   * @param {Practica[]} practicas - id
   * @param {Sede[]} sedes - id
   * @param {DisponibilidadHoraria[]} disponibilidades
   */
  constructor(usuario, matricula, nombre, especialidades = [], practicas = [], sedes = [], disponibilidades = []) {
    /** @type {string} */
    this.#id = String(Medico.numId);
    /** @type {Usuario} */
    this.#usuario = usuario;
    /** @type {string} */
    this.#matricula = matricula;
    /** @type {string} */
    this.#nombre = nombre;
    /** @type {Especialidad[]} */
    this.#especialidades = especialidades;
    /** @type {Practica[]} */
    this.#practicas = practicas;
    /** @type {Sede[]} */
    this.#sedes = sedes;
    /** @type {DisponibilidadHoraria[]} */
    this.#disponibilidades = disponibilidades;

    Medico.numId++;
  }

  get id() {return this.#id;}

  get matricula() {return this.#matricula;}

  get disponibilidades() {return this.#disponibilidades;}

  get especialidades() { return this.#especialidades;}

  agregarEspecialidad(especialidad) {
  this.#especialidades.push(especialidad);}

  eliminarEspecialidad(idEspecialidad) {
    this.#especialidades = this.#especialidades.filter(
      e => e.id !== idEspecialidad
    );
  }

  reemplazarEspecialidad(idEspecialidad, nuevaEspecialidad) {
    this.#especialidades = this.#especialidades.map(e =>
      e.id === idEspecialidad ? nuevaEspecialidad : e
    );
  }

    get practicas() { 
    return this.#practicas;
  }

  agregarPractica(practica) {
    this.#practicas.push(practica);
  }

  eliminarPractica(idPractica) {
    this.#practicas = this.#practicas.filter(
      p => p.id !== idPractica
    );
  }
  actualizar(data) {
    if (data.usuario !== undefined) this.#usuario = data.usuario;
    if (data.matricula !== undefined) this.#matricula = data.matricula;
    if (data.nombre !== undefined) this.#nombre = data.nombre;
    if (data.especialidades !== undefined) this.#especialidades = Array.isArray(data.especialidades) ? data.especialidades : [];
    if (data.practicas !== undefined) this.#practicas = Array.isArray(data.practicas) ? data.practicas : [];
    if (data.sedes !== undefined) this.#sedes = Array.isArray(data.sedes) ? data.sedes : [];
  }

  toJSON() {
    return {
      id: this.#id,
      usuario: this.#usuario,
      matricula: this.#matricula,
      nombre: this.#nombre,
      especialidades: this.#especialidades,
      practicas: this.#practicas,
      sedes: this.#sedes,
      disponibilidades: this.#disponibilidades
    };
  }

  /**
   * @param {DisponibilidadHoraria} disponibilidad
   * @returns {void}
   */

  // Agrega nuevas disponibilidades, sumado a las que ya tenia el medico
  definirDisponibilidad(disponibilidad) {
    disponibilidad.forEach(dispo => {
      this.#disponibilidades.push(new DisponibilidadHoraria(DiaSemana[dispo.diaSemana], dispo.horaDesde, dispo.horaHasta));
    });
  }

  // Reemplaza toda la disponibilidad del medico con la nueva lista
  reemplazarDisponibilidad(disponibilidades) {
    this.#disponibilidades = [];
    disponibilidades.forEach(dispo => {
      this.#disponibilidades.push(new DisponibilidadHoraria(DiaSemana[dispo.diaSemana], dispo.horaDesde, dispo.horaHasta));
    });
  }

  eliminarDisponibilidad(diaSemana, horaDesde, horaHasta) {
    this.#disponibilidades = this.#disponibilidades.filter(d => 
      !(d.diaSemana === DiaSemana[diaSemana] && 
        d.horaDesde === horaDesde && 
        d.horaHasta === horaHasta)
    );
  }
  
}

export default Medico;
