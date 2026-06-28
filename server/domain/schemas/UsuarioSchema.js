import mongoose from 'mongoose';

const usuarioSchema = new mongoose.Schema({
  nombreUsuario: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  rol: { type: String, required: true, enum: ['paciente', 'medico', 'admin'], default: 'paciente' },

}, {
  collection: 'usuarios',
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

export const UsuarioModel = mongoose.model('Usuario', usuarioSchema);
