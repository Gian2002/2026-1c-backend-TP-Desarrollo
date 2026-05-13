import mongoose from 'mongoose';

const disponibilidadHorariaSchema = new mongoose.Schema({
  diaSemana: { type: Number, required: true },
  horaDesde: { type: String, required: true },
  horaHasta: { type: String, required: true },
  sede: { type: mongoose.Schema.Types.ObjectId, ref: 'Sede', required: true },
  especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad', default: null },
  practica: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica', default: null },
}, { _id: false });

const medicoSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  matricula: { type: String, required: true, unique: true },
  nombre: { type: String, required: true },
  especialidades: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad' }],
  practicas: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Practica' }],
  sedes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Sede' }],
  disponibilidades: { type: [disponibilidadHorariaSchema], default: [] },
}, {
  collection: 'medicos',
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

export const MedicoModel = mongoose.model('Medico', medicoSchema);
