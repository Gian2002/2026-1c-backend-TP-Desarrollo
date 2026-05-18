import mongoose from 'mongoose';

const cambioEstadoTurnoSchema = new mongoose.Schema({
  fechaHoraIngreso: { type: Date, required: true },
  estado: { type: String, required: true },
  motivo: { type: String, default: '' },
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
}, { _id: false });

const turnoSchema = new mongoose.Schema({
  medico: { type: mongoose.Schema.Types.ObjectId, ref: 'Medico', required: true },
  paciente: { type: mongoose.Schema.Types.ObjectId, ref: 'Paciente', required: true },
  fechaHora: { type: Date, required: true },
  practica: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica', default: null },
  especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad', default: null },
  estado: { type: String, required: true },
  costo: { type: Number, required: true },
  sede: { type: mongoose.Schema.Types.ObjectId, ref: 'Sede', default: null },
  historialEstados: { type: [cambioEstadoTurnoSchema], default: [] },
}, {
  collection: 'turnos',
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

export const TurnoModel = mongoose.model('Turno', turnoSchema);
