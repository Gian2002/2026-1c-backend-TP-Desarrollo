import mongoose from 'mongoose';
import { SedeModel } from '../domain/schemas/SedeSchema.js';

class SedeRepository {

  obtenerTodos() {
    return SedeModel.find().exec();
  }

  crear(sede) {
    return SedeModel.create({
      nombre: sede.nombre,
      direccion: sede.direccion,
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return SedeModel.findById(id).exec();
  }

  buscarPorNombre(nombre) {
    return SedeModel.findOne({
      nombre: new RegExp(`^${nombre}$`, 'i')
    }).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.direccion !== undefined) update.direccion = datos.direccion;
    return SedeModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return SedeModel.findByIdAndDelete(id).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default SedeRepository;
