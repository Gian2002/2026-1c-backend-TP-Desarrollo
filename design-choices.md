# 📌 Decisiones de Diseño

  En este documento se detallan las principales decisiones de diseño tomadas durante el desarrollo, junto con sus justificaciones y alternativas consideradas, teniendo en cuenta el enunciado provisto.

# Entidades de negocios

En referencia al diagrama de clases provisto en el enunciado, mayormente modelamos exactamente como estaban la mayoría de las entidades. Destacar que todas las clases poseen atributos privados y sus respectivos getters y setters, para
mantener un mayor encapsulamiento. También poseen un método `toJSON()` para que dentro del Postman se muestren las instancias correctamente. Destacar un cambio mínimo que se realizó en el ENUM `DiaSemana`, donde se cambió el DOMINGO a "0" en vez de "7" dado a una convención del método `.getDay()`. En la `entrega2` se pasó a utilizar IDs numéricos a usar IDs alfanuméricos, ya que al conectar la base de datos NoSQL, Mongo se maneja con Object.Ids, que son alfanuméricos.

# Arquitectura

En cuanto a la arquitectura, incorporamos adicionalmente una capa conceptual de dominio, encargada de representar los ENUMS y las clases con sus respectivos atributos y métodos del problema que se busca resolver. También se detalla un
patrón de diseño Factory y un Manager para gestionar las notificaciones, y una subcarpeta de `schemas` para gestionar todo lo relacionado al ODM (Mongoose). Adicionalmente, en el sistema se decidió implementar los componentes principales de la arquitectura (repositories, services y controllers) como singletons, o sea, hicimos que 
exista una única instancia de cada uno durante todo el ciclo de vida de la aplicación, ya que asi evitabamos crear innecesariamente múltiples instancias de componentes que no requieren tener un estado propio por request, lo que además
reduce el consumo de memoria. En los routers decidimos que esto no era muy relevante y no aportaba utilidad destacable. Además, se agregó una carpeta de `docs` donde se manejaron los paths sel SWAGGER

# Manejo de errores

Agregamos un módulo de `errors` para cada clase en la que implementamos CRUDs, con sus respectivos códigos de errores correspondientes, además de un mensaje breve detallando la resolución en base al cumplimiento o no de las promesas. Además, tenemos una carpeta de `middlewares` donde se gestionaron los middlewares del `asyncHandler` (lógica de next donde se le mandan los errores al errorHandler) y del `pageNotFoundMiddleware`. Se agregó una carpeta de `validators` donde hay un Validator.js para la gran mayoría de entidades que poseen CRUDS, donde se gestionaron validaciones con `.zod`.

