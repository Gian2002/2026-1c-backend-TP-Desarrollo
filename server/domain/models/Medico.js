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

  get usuario() {return this.#usuario;}

  get matricula() {return this.#matricula;}

  get nombre() {return this.#nombre;}

  get especialidades() {return this.#especialidades;}

  get practicas() {return this.#practicas;}

  get sedes() {return this.#sedes;}

  get disponibilidades() {return this.#disponibilidades;}

  agregarEspecialidad(especialidad) {
    this.#especialidades.push(especialidad);
  }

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
   * @param {DisponibilidadHoraria[]} disponibilidades - instancias ya construidas (el service resuelve sede/servicio)
   * @returns {void}
   */
  definirDisponibilidad(disponibilidades) {
    disponibilidades.forEach(d => this.#disponibilidades.push(d));
  }

  // Reemplaza toda la disponibilidad del medico con instancias ya construidas
  reemplazarDisponibilidad(disponibilidades) {
    this.#disponibilidades = [...disponibilidades];
  }

  eliminarDisponibilidad(diaSemana, horaDesde, horaHasta) {
    const dia = typeof diaSemana === 'number' ? diaSemana : DiaSemana[diaSemana];
    this.#disponibilidades = this.#disponibilidades.filter(d =>
      !(d.diaSemana === dia &&
        d.horaDesde === horaDesde &&
        d.horaHasta === horaHasta)
    );
  }
  
}

export default Medico;
