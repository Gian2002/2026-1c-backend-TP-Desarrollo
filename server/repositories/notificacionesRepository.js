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

  async obtenerPorUsuarioId(usuarioId, page = 1, limit = 10) {
    if (!mongoose.isValidObjectId(usuarioId)) return { totalItems: 0, totalPages: 0, data: [] };
    const ahora = new Date();
    const filtro = {
      destinatario: usuarioId,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    };
    const [totalItems, data] = await Promise.all([
      NotificacionModel.countDocuments(filtro).exec(),
      NotificacionModel.find(filtro)
        .populate(POBLAR)
        .sort({ fechaHoraCreacion: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec()
    ]);
    return { totalItems, totalPages: Math.ceil(totalItems / limit), data };
  }

  async obtenerNuevasPorUsuarioId(usuarioId, page = 1, limit = 10) {
    if (!mongoose.isValidObjectId(usuarioId)) return { totalItems: 0, totalPages: 0, data: [] };
    const ahora = new Date();
    const filtro = {
      destinatario: usuarioId,
      leida: false,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    };
    const [totalItems, data] = await Promise.all([
      NotificacionModel.countDocuments(filtro).exec(),
      NotificacionModel.find(filtro)
        .populate(POBLAR)
        .sort({ fechaHoraCreacion: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec()
    ]);
    return { totalItems, totalPages: Math.ceil(totalItems / limit), data };
  }

  async obtenerLeidasPorUsuarioId(usuarioId, page = 1, limit = 10) {
    if (!mongoose.isValidObjectId(usuarioId)) return { totalItems: 0, totalPages: 0, data: [] };
    const ahora = new Date();
    const filtro = {
      destinatario: usuarioId,
      leida: true,
      $or: [{ diaVisible: null }, { diaVisible: { $lte: ahora } }],
    };
    const [totalItems, data] = await Promise.all([
      NotificacionModel.countDocuments(filtro).exec(),
      NotificacionModel.find(filtro)
        .populate(POBLAR)
        .sort({ fechaHoraCreacion: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec()
    ]);
    return { totalItems, totalPages: Math.ceil(totalItems / limit), data };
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
