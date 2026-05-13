import mongoose from 'mongoose';

const cambioEstadoTurnoSchema = new mongoose.Schema({
  fechaHoraIngreso: { type: Date, required: true },
  estado: { type: String, required: true },
  motivo: { type: String, default: '' },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  turno: { type: mongoose.Schema.Types.ObjectId, ref: 'Turno', default: null },
}, {
  collection: 'cambiosEstadoTurno',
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

export const CambioEstadoTurnoModel = mongoose.model('CambioEstadoTurno', cambioEstadoTurnoSchema);
