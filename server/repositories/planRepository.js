import mongoose from 'mongoose';
import { PlanModel } from '../domain/schemas/PlanSchema.js';

class PlanRepository {

  obtenerTodos() {
    return PlanModel.find()
      .populate('coberturasEspecialidad.especialidad coberturasPractica.practica')
      .exec();
  }

  crear(plan) {
    return PlanModel.create({
      nombre: plan.nombre,
      coberturasEspecialidad: (plan.coberturasEspecialidad ?? []).map(c => ({
        especialidad: c.especialidad?.id ?? c.especialidad,
        nivel: c.nivel,
        porcentajeCobertura: c.porcentajeCobertura ?? 0,
      })),
      coberturasPractica: (plan.coberturasPractica ?? []).map(c => ({
        practica: c.practica?.id ?? c.practica,
        nivel: c.nivel,
        porcentajeCobertura: c.porcentajeCobertura ?? 0,
      })),
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PlanModel.findById(id)
      .populate('coberturasEspecialidad.especialidad coberturasPractica.practica')
      .exec();
  }

  buscarPorNombre(nombre) {
    return PlanModel.findOne({ nombre })
      .populate('coberturasEspecialidad.especialidad coberturasPractica.practica')
      .exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.coberturasEspecialidad !== undefined) {
      update.coberturasEspecialidad = datos.coberturasEspecialidad.map(c => ({
        especialidad: c.especialidad?.id ?? c.especialidad,
        nivel: c.nivel,
        porcentajeCobertura: c.porcentajeCobertura ?? 0,
      }));
    }
    if (datos.coberturasPractica !== undefined) {
      update.coberturasPractica = datos.coberturasPractica.map(c => ({
        practica: c.practica?.id ?? c.practica,
        nivel: c.nivel,
        porcentajeCobertura: c.porcentajeCobertura ?? 0,
      }));
    }
    return PlanModel.findByIdAndUpdate(id, update, { new: true })
      .populate('coberturasEspecialidad.especialidad coberturasPractica.practica')
      .exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PlanModel.findByIdAndDelete(id).exec();
  }

  obtenerCoberturasPractica(planId) {
    return this.buscarPorId(planId).then(plan => plan ? plan.coberturasPractica : null);
  }

  obtenerCoberturasEspecialidad(planId) {
    return this.buscarPorId(planId).then(plan => plan ? plan.coberturasEspecialidad : null);
  }

  agregarCoberturaPractica(planId, cobertura) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    return PlanModel.findByIdAndUpdate(
      planId,
      { $push: { coberturasPractica: {
        practica: cobertura.practica?.id ?? cobertura.practica,
        nivel: cobertura.nivel,
        porcentajeCobertura: cobertura.porcentajeCobertura ?? 0,
      } } },
      { new: true }
    ).populate('coberturasEspecialidad.especialidad coberturasPractica.practica').exec();
  }

  actualizarCoberturaPractica(planId, practicaId, datos) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    const update = {};
    if (datos.nivel !== undefined) update['coberturasPractica.$.nivel'] = datos.nivel;
    if (datos.porcentajeCobertura !== undefined) update['coberturasPractica.$.porcentajeCobertura'] = datos.porcentajeCobertura;

    return PlanModel.findOneAndUpdate(
      { _id: planId, 'coberturasPractica.practica': practicaId },
      { $set: update },
      { new: true }
    ).then(plan => {
      if (!plan) return null;
      return plan.coberturasPractica.find(c => String(c.practica) === String(practicaId)) ?? null;
    });
  }

  eliminarCoberturaPractica(planId, practicaId) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    return PlanModel.findById(planId).then(plan => {
      if (!plan) return null;
      const cobertura = plan.coberturasPractica.find(c => String(c.practica) === String(practicaId));
      if (!cobertura) return null;
      return PlanModel.findByIdAndUpdate(
        planId,
        { $pull: { coberturasPractica: { practica: practicaId } } },
        { new: true }
      ).then(() => cobertura);
    });
  }

  agregarCoberturaEspecialidad(planId, cobertura) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    return PlanModel.findByIdAndUpdate(
      planId,
      { $push: { coberturasEspecialidad: {
        especialidad: cobertura.especialidad?.id ?? cobertura.especialidad,
        nivel: cobertura.nivel,
        porcentajeCobertura: cobertura.porcentajeCobertura ?? 0,
      } } },
      { new: true }
    ).populate('coberturasEspecialidad.especialidad coberturasPractica.practica').exec();
  }

  actualizarCoberturaEspecialidad(planId, especialidadId, datos) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    const update = {};
    if (datos.nivel !== undefined) update['coberturasEspecialidad.$.nivel'] = datos.nivel;
    if (datos.porcentajeCobertura !== undefined) update['coberturasEspecialidad.$.porcentajeCobertura'] = datos.porcentajeCobertura;

    return PlanModel.findOneAndUpdate(
      { _id: planId, 'coberturasEspecialidad.especialidad': especialidadId },
      { $set: update },
      { new: true }
    ).then(plan => {
      if (!plan) return null;
      return plan.coberturasEspecialidad.find(c => String(c.especialidad) === String(especialidadId)) ?? null;
    });
  }

  eliminarCoberturaEspecialidad(planId, especialidadId) {
    if (!mongoose.isValidObjectId(planId)) return Promise.resolve(null);
    return PlanModel.findById(planId).then(plan => {
      if (!plan) return null;
      const cobertura = plan.coberturasEspecialidad.find(c => String(c.especialidad) === String(especialidadId));
      if (!cobertura) return null;
      return PlanModel.findByIdAndUpdate(
        planId,
        { $pull: { coberturasEspecialidad: { especialidad: especialidadId } } },
        { new: true }
      ).then(() => cobertura);
    });
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default PlanRepository;
