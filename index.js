import express from "express";
import { z } from "zod";

const app = express();

app.use(express.json());

app.get("/v1/healthcheck", (req, res) => {
  res.json({
    status: "ok",
  });
});

const puerto = 3000;
app.listen(puerto, () => {
  console.log("El servidor inicializo correctamente en el puerto http://localhost:" + puerto);
  console.log("Endpoints:");
  console.log( "GET http://localhost:" + puerto + "/v1/healthcheck");
});
