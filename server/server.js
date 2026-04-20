const app = require('./app');

const PORT = 3000
const HOST = 'localhost'

app.get("/v1/healthcheck", (req, res) => {
  res.json({
    status: "ok",
  });
})

app.listen(PORT, HOST, () => {
  console.log("El servidor inicializo correctamente en el puerto http://localhost:" + PORT);
  console.log("Endpoints:");
  console.log( "GET http://localhost:" + PORT + "/v1/healthcheck");
});