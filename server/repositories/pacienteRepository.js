import mongoose from 'mongoose';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';

class PacienteRepository {

  obtenerTodos() {
    return PacienteModel.find()
      .populate('usuario obraSocial plan')
      .exec();
  }

  crear(paciente) {
    return PacienteModel.create({
      usuario: paciente.usuario?.id ?? paciente.usuario ?? null,
      nombre: paciente.nombre,
      dni: paciente.dni,
      fechaNacimiento: paciente.fechaNacimiento,
      obraSocial: paciente.obraSocial?.id ?? paciente.obraSocial ?? null,
      plan: paciente.plan?.id ?? paciente.plan ?? null,
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PacienteModel.findById(id)
      .populate('usuario obraSocial plan')
      .exec();
  }

  buscarPorDni(dni) {
    return PacienteModel.findOne({ dni })
      .populate('usuario obraSocial plan')
      .exec();
  }

  buscarPorUsuarioId(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve(null);
    return PacienteModel.findOne({ usuario: usuarioId })
      .populate('usuario obraSocial plan')
      .exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.usuario !== undefined) update.usuario = datos.usuario?.id ?? datos.usuario;
    if (datos.dni !== undefined) update.dni = datos.dni;
    if (datos.fechaNacimiento !== undefined) update.fechaNacimiento = datos.fechaNacimiento;
    if (datos.obraSocial !== undefined) update.obraSocial = datos.obraSocial?.id ?? datos.obraSocial;
    if (datos.plan !== undefined) update.plan = datos.plan?.id ?? datos.plan;
    return PacienteModel.findByIdAndUpdate(id, update, { new: true })
      .populate('usuario obraSocial plan')
      .exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return PacienteModel.findByIdAndDelete(id).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default PacienteRepository;
