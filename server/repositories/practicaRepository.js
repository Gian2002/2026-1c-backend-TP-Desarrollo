import mongoose from 'mongoose';
import { PracticaModel } from '../domain/schemas/PracticaSchema.js';

class PracticaRepository {

  obtenerTodos() {
    return PracticaModel.find().exec();
  }

  crear(practica) {
    return PracticaModel.create({
      codigo: practica.codigo,
      nombre: practica.nombre,
      duracionTurnoEnMins: practica.duracionTurnoEnMins,
      costo: practica.costo,
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PracticaModel.findById(id).exec();
  }

  buscarPorCodigo(codigo) {
    return PracticaModel.findOne({
      codigo: new RegExp(`^${codigo}$`, 'i')
    }).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.codigo !== undefined) update.codigo = datos.codigo;
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.duracionTurnoEnMins !== undefined) update.duracionTurnoEnMins = datos.duracionTurnoEnMins;
    if (datos.costo !== undefined) update.costo = datos.costo;
    return PracticaModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PracticaModel.findByIdAndDelete(id).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default PracticaRepository;
