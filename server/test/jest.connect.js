import { connectMongo, disconnectMongo } from '../db/mongoose.js';
// Importar todos los schemas para registrarlos en Mongoose
import '../domain/schemas/UsuarioSchema.js';
import '../domain/schemas/EspecialidadSchema.js';
import '../domain/schemas/PracticaSchema.js';
import '../domain/schemas/SedeSchema.js';
import '../domain/schemas/MedicoSchema.js';
import '../domain/schemas/PacienteSchema.js';
import '../domain/schemas/PlanSchema.js';
import '../domain/schemas/ObraSocialSchema.js';
import '../domain/schemas/TurnoSchema.js';
import '../domain/schemas/NotificacionSchema.js';
import '../domain/schemas/CambioEstadoTurnoSchema.js';

// Usa la MONGO_URI existente o `mongodb://localhost:27017/sweet_medical` por defecto
beforeAll(async () => {
  process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/sweet_medical';
  await connectMongo();
});

afterAll(async () => {
  await disconnectMongo();
});
