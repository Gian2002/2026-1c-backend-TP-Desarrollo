import mongoose from 'mongoose';
import { EspecialidadModel } from '../domain/schemas/EspecialidadSchema.js';

class EspecialidadRepository {

  obtenerTodos() {
    return EspecialidadModel.find().exec();
  }

  crear(especialidad) {
    return EspecialidadModel.create({
      nombre: especialidad.nombre,
      duracionTurnoEnMins: especialidad.duracionTurnoEnMins,
      costoConsulta: especialidad.costoConsulta,
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return EspecialidadModel.findById(id).exec();
  }

  buscarPorNombre(nombre) {
    return EspecialidadModel.findOne({
      nombre: new RegExp(`^${nombre}$`, 'i')
    }).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.duracionTurnoEnMins !== undefined) update.duracionTurnoEnMins = datos.duracionTurnoEnMins;
    if (datos.costoConsulta !== undefined) update.costoConsulta = datos.costoConsulta;
    return EspecialidadModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return EspecialidadModel.findByIdAndDelete(id).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default EspecialidadRepository;
