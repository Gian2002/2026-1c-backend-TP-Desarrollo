import 'dotenv/config';
import app from './app.js';
import { connectMongo } from './db/mongoose.js';

const PORT = 8080;
const HOST = 'localhost';

await connectMongo();

app.listen(PORT, HOST, () => {
  console.log("El servidor inicializo correctamente en el puerto " + PORT);
});
