# 📌 GIT Flow

  Para el desarrollo del trabajo se adoptó una estrategia de trabajo basada en **ramas**, con el objetivo de mantener el código organizado, facilitar la colaboración y evitar conflictos.

# Idea general

  Nuestra idea principal era agregar una rama llamada `entrega#` (siendo # el número de instancia de entrega) que sería de la que se haría el **Pull Request** a la rama `main` a la hora de evaluar dichas instancias de entrega.
La idea inicial luego de eso era crear ramas específicas donde se trabaja por funcionalidad, para no pisarnos entre nosotros (por ejemplo, una rama exclusiva para tests) y luego mergearlas a `entrega#`, resolviendo los conflictos que 
surjan en el proceso y haciendo cambios necesarios en el caso de que se formen errores inesperados.

# Entrega 1

Empezamos creando dos ramas en base a lo que se pedía en el enunciado: `disponibilidad-medicos` y `administracion-turnos`, que en principio serían las ramas principales de esta entrega, ya que eran las funcionalidades que más tiempo nos
iba a llevar implementar: los CRUDs de disponibilidad de médicos y los de alta de turnos. Sin embargo, mientras fuimos avanzando e implementando los cruds en las entidades correspondientes, empezando por pacientes y médicos, nos dimos
cuenta que era más cómodo realizar los CRUDs de todas las clases que lo precisen, por lo que terminamos concluyendo que lo mejor para nuestro caso era separar las ramas en base a los CRUDs de las entidades de negocio, y no en base a los 
requisitos. De esta forma nacen ramas como `dominio` donde se modelaron todas las entidades o `cobertura-práctica` donde no sólo se modelo la entidad **CoberturaPráctica** si no también la entidad **CoberturaEspecialidad**. En este punto 
en las ramas de `disponibilidad-medicos` y `administracion-turnos` se terminaron modelando los CRUDs de todas las entidades que se relacionaban con el requisito que detallaban, por lo que entendemos que la organización no fue la óptima.
También debido a esto fuimos mergeando ramas porque habia cambios que se necesitaban mayormente en estas dos ramas, que englobaban todo el requisito. Esto va a ser optimizado en las siguientes entregas para que sea más entendible a la
hora de describirlo.
