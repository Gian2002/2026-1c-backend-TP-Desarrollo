import mongoose from 'mongoose';

const pacienteSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.Mixed, default: null },
  nombre: { type: String, required: true },
  dni: { type: String, required: true, unique: true },
  fechaNacimiento: { type: Date, required: true },
  obraSocial: { type: mongoose.Schema.Types.Mixed, default: null },
  plan: { type: mongoose.Schema.Types.Mixed, default: null },
  historialEstados: { type: [mongoose.Schema.Types.Mixed], default: [] },
}, {
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      ret.id = ret._id.toString();
      delete ret._id;
      return ret;
    },
  },
});

export const PacienteModel = mongoose.model('Paciente', pacienteSchema);
