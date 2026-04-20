import app from './app.js';

const PORT = 8080
const HOST = 'localhost'

const server = app.listen(PORT, HOST, () => {
  console.log("El servidor inicializo correctamente en el puerto http://localhost:" + PORT);
  console.log("Endpoints:");
  console.log( "GET http://localhost:" + PORT + "/v1/healthcheck");
});