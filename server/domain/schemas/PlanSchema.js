import mongoose from 'mongoose';

const coberturaEspecialidadSchema = new mongoose.Schema({
  especialidad: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad', required: true },
  nivel: { type: String, required: true },
  porcentajeCobertura: { type: Number, default: 0 },
}, { _id: false });

const coberturaPracticaSchema = new mongoose.Schema({
  practica: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica', required: true },
  nivel: { type: String, required: true },
  porcentajeCobertura: { type: Number, default: 0 },
}, { _id: false });

const planSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  coberturasEspecialidad: { type: [coberturaEspecialidadSchema], default: [] },
  coberturasPractica: { type: [coberturaPracticaSchema], default: [] },
}, {
  collection: 'planes',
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

export const PlanModel = mongoose.model('Plan', planSchema);
