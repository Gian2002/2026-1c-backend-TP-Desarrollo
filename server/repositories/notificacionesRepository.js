import mongoose from 'mongoose';
import { NotificacionModel } from '../domain/schemas/NotificacionSchema.js';

function idOf(value) {
  return value?._id ?? value?.id ?? value;
}

const POBLAR = 'destinatario remitente turno';

class NotificacionRepository {

  crear(notificacion) {
    return NotificacionModel.create({
      destinatario: idOf(notificacion.destinatario),
      remitente: idOf(notificacion.remitente) ?? null,
      mensaje: notificacion.mensaje,
      fechaHoraCreacion: notificacion.fechaHoraCreacion ?? new Date(),
      fechaHoraLeida: notificacion.fechaHoraLeida ?? null,
      leida: notificacion.leida ?? false,
      diaVisible: notificacion.diaVisible ?? null,
      turno: idOf(notificacion.turnoId ?? notificacion.turno) ?? null,
    });
  }

  obtenerPorUsuarioId(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve([]);
    const ahora = new Date();
    return NotificacionModel.find({
      destinatario: usuarioId,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    }).populate(POBLAR).exec();
  }

  obtenerNuevasPorUsuarioId(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve([]);
    const ahora = new Date();
    return NotificacionModel.find({
      destinatario: usuarioId,
      leida: false,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    }).populate(POBLAR).exec();
  }

  obtenerLeidasPorUsuarioId(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve([]);
    const ahora = new Date();
    return NotificacionModel.find({
      destinatario: usuarioId,
      leida: true,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    }).populate(POBLAR).exec();
  }

  buscarPorTurnoId(turnoId) {
    if (!mongoose.isValidObjectId(turnoId)) return Promise.resolve([]);
    return NotificacionModel.find({ turno: turnoId }).populate(POBLAR).exec();
  }

  eliminarPorId(notificacionId) {
    if (!mongoose.isValidObjectId(notificacionId)) return Promise.resolve(null);
    return NotificacionModel.findByIdAndDelete(notificacionId).exec();
  }

  eliminarRecordatoriosPorTurnoId(turnoId) {
    if (!mongoose.isValidObjectId(turnoId)) return Promise.resolve([]);
    const filtro = { turno: turnoId, diaVisible: { $ne: null } };
    return NotificacionModel.find(filtro).then(docs => {
      return NotificacionModel.deleteMany(filtro).then(() => docs);
    });
  }

  marcarComoLeida(usuarioId, notificacionId) {
    if (!mongoose.isValidObjectId(usuarioId) || !mongoose.isValidObjectId(notificacionId)) {
      return Promise.resolve(null);
    }
    return NotificacionModel.findOneAndUpdate(
      { _id: notificacionId, destinatario: usuarioId },
      { leida: true, fechaHoraLeida: new Date() },
      { new: true }
    ).populate(POBLAR).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default NotificacionRepository;
