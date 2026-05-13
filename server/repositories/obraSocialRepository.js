import mongoose from 'mongoose';
import { ObraSocialModel } from '../domain/schemas/ObraSocialSchema.js';

class ObraSocialRepository {

  obtenerTodos() {
    return ObraSocialModel.find().populate('planes').exec();
  }

  crear(obraSocial) {
    return ObraSocialModel.create({
      nombre: obraSocial.nombre,
      planes: (obraSocial.planes ?? []).map(p => p?.id ?? p),
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return ObraSocialModel.findById(id).populate('planes').exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.planes !== undefined) update.planes = datos.planes.map(p => p?.id ?? p);
    return ObraSocialModel.findByIdAndUpdate(id, update, { new: true })
      .populate('planes')
      .exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return ObraSocialModel.findByIdAndDelete(id).exec();
  }

  agregarPlanAObraSocial(id, plan) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return ObraSocialModel.findByIdAndUpdate(
      id,
      { $addToSet: { planes: plan?.id ?? plan } },
      { new: true }
    ).populate('planes').exec();
  }

  eliminarPlanDeObraSocial(id, planId) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return ObraSocialModel.findByIdAndUpdate(
      id,
      { $pull: { planes: planId } },
      { new: true }
    ).populate('planes').exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default ObraSocialRepository;
