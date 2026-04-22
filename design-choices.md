# 📌 Decisiones de Diseño

  En este documento se detallan las principales decisiones de diseño tomadas durante el desarrollo, junto con sus justificaciones y alternativas consideradas, teniendo en cuenta el enunciado provisto.

# Entidades de negocios

En referencia al diagrama de clases provisto en el enunciado, mayormente modelamos exactamente como estaban la mayoría de las entidades. Destacar que todas las clases poseen atributos privados y sus respectivos getters y setters, para
mantener un mayor encapsulamiento. También poseen un método `toJSON()` para que dentro del Postman se muestren las instancias correctamente.

# Arquitectura

En cuanto a la arquitectura, incorporamos adicionalmente una capa conceptual de dominio, encargada de representar los ENUMS y las clases con sus respectivos atributos y métodos del problema que se busca resolver. También se detalla un
patrón de diseño Factory (no relevante en esta entrega). Adicionalmente, en el sistema se decidió implementar los componentes principales de la arquitectura (repositories, services y controllers) como singletons, o sea, hicimos que 
exista una única instancia de cada uno durante todo el ciclo de vida de la aplicación, ya que asi evitabamos crear innecesariamente múltiples instancias de componentes que no requieren tener un estado propio por request, lo que además
reduce el consumo de memoria. En los routers decidimos que esto no era muy relevante y no aportaba utilidad destacable.

# Manejo de errores

Agregamos un módulo de `errors` para cada clase en la que implementamos CRUDs, con sus respectivos códigos de errores correspondientes, además de un mensaje breve detallando la resolución en base al cumplimiento o no de las promesas.

