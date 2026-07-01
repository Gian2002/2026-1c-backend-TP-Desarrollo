import mongoose from 'mongoose';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';

class UsuarioRepository {

  obtenerTodos() {
    return UsuarioModel.find().exec();
  }

  crear(usuario) {
    return UsuarioModel.create({
      nombreUsuario: usuario.nombreUsuario,
      password: usuario.password,
      email: usuario.email,
      rol: usuario.rol
    });
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return UsuarioModel.findById(id).exec();
  }

  buscarPorNombreUsuario(nombreUsuario) {
    return UsuarioModel.findOne({
      nombreUsuario: new RegExp(`^${nombreUsuario}$`, 'i')
    }).exec();
  }

  buscarPorEmail(email) {
    return UsuarioModel.findOne({
        email: new RegExp(`^${email}$`, 'i')
    }).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.nombreUsuario !== undefined) update.nombreUsuario = datos.nombreUsuario;
    if (datos.password !== undefined) update.password = datos.password;
    return UsuarioModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return UsuarioModel.findByIdAndDelete(id).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default UsuarioRepository;
