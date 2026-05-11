import 'dotenv/config';
import { connectMongo, disconnectMongo } from '../db/mongoose.js';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';

await connectMongo();

if (await PacienteModel.countDocuments() === 0) {
  await PacienteModel.insertMany([
    {
      nombre: "Leo Messi",
      dni: "35123456",
      fechaNacimiento: new Date("1995-04-12"),
    },
    {
      nombre: "Carolina Lorenzini",
      dni: "35923446",
      fechaNacimiento: new Date("1980-04-12"),
    },
  ]);
  console.log("Seed insertado.");
} else {
  console.log("Colección no vacía, seed omitido.");
}

await disconnectMongo();
