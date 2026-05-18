[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/Hp1cF9Q4)

# 2026 1C - TP BACKEND - Grupo 14

# Integrantes

* Guadalupe Sofía Hryb Alvarez
* Jeronimo Fermepin Galdo
* Javier Vernengo Maffei
* Agustin Ivan Scali
* Gian Marco Chianetta Ahumada

 [Enunciado del TP](https://docs.google.com/document/d/1U5EYxgEFmlcIr6KldAwtHsrHBdGdVMfGUFunTRVTvwI/edit?usp=sharing)
  
# Aclaraciones

## IDE utilizado

Entre IntelliJ y Visual Studio Code nos terminamos decantando por VSCode debido a extensiones que nos serían más útiles como Liveshare (usada en los primeros dos commits).

## Arquitectura utilizada

  Como se detalla en el enunciado, utilizamos una arquitectura en capas, donde el objetivo era estructurar el sistema mediante una clara separación de responsabilidades entre sus distintos componentes. Además, aporta escalabilidad al
sistema, ya que es posible extender funcionalidades sin afectar significativamente otras partes del sistema.

### Capa de Presentación

  Esta capa es la encargada de la interacción entre el sistema y el exterior, mediante solicitudes HTTP. Dentro del proyecto, esta capa está compuesta por:

- Routers: definen las rutas o endpoints disponibles de la API. La mayoría de clases modeladas poseen rutas y endpoints específicos para ellas, a excepción de, por ejemplo, CoberturaPractica o CoberturaEspecialidad, que se manejaron en la URL destinada a los planes.
- Controllers: reciben las requests, procesan los parámetros de entrada y delegan la lógica correspondiente a la capa de negocio.

### Capa de Negocio

Esta capa concentra la lógica principal del sistema y las reglas de negocio. Dentro del proyecto, está representada por:

- Services: implementan las funcionalidades centrales, aplican validaciones, reglas y coordinan las operaciones necesarias para cumplir con cada caso de uso.

### Capa de Acceso a Datos

Esta capa se encarga de la gestión y almacenamiento de la información del sistema. Dentro del proyecto, está compuesta por:

- Repositories: abstraen el acceso a los datos, encapsulando las operaciones necesarias para su manipulación.

Como DBMS (Database Management System) usamos MongoDB, un software que administra Bases de Datos No relacionales, donde se persisten los datos y entidades modeladas en el trabajo.

# Dependencias

A continuación se listan las principales dependencias utilizadas en el trabajo:
* **express**: framework para crear el servidor y manejar rutas HTTP.
* **zod**: librería para validación de datos mediante esquemas.
* **dotenv**: permite gestionar variables de entorno desde un archivo .env.
* **cors**: middleware para habilitar solicitudes entre distintos orígenes.
* **jest**: herramienta para realizar tests unitarios automatizados.
* **babel-jest**: permite ejecutar tests con sintaxis moderna de JavaScript.
* **mongoose**: librería ODM permite modelar y gestionar datos de MongoDB desde Node.js.
* **swagger-ui-express**: middleware que permite mostrar documentación interactiva de APIs en aplicaciones Express.

# Documentación Adicional

Para mantener el README principal enfocado en la descripción general del trabajo, se documentaron en archivos separados algunas decisiones clave del desarrollo:

* `design-choices.md` → se detallaron las decisiones de diseño arquitectónicas y de implementación
* `git-flow.md` → se describió el flujo de trabajo con Git, convenciones de commits y estrategia de versionado utilizada durante el desarrollo


