import mongoose from 'mongoose';

const notificacionSchema = new mongoose.Schema({
  destinatario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  remitente: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  mensaje: { type: String, required: true },
  fechaHoraCreacion: { type: Date, default: Date.now },
  fechaHoraLeida: { type: Date, default: null },
  leida: { type: Boolean, default: false },
  diaVisible: { type: Date, default: null },
  turno: { type: mongoose.Schema.Types.ObjectId, ref: 'Turno', default: null },
}, {
  collection: 'notificaciones',
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      if (ret._id) {
        ret.id = ret._id.toString();
        delete ret._id;
      }
      return ret;
    },
  },
});

export const NotificacionModel = mongoose.model('Notificacion', notificacionSchema);
