import Paciente from '../domain/models/Paciente.js';

class PacientesRepository {
  constructor() {
    this.pacientes = [new Paciente(13, null, "Leo Messi", "35123456", new Date("1995-04-12"),
      null, null),
    new Paciente(14, null, "Carolina Lorenzini", "35923446", new Date("1980-04-12"),
      null, null),];
    this.nextId = 1;
  }

  obtenerTodos() {
    return new Promise((resolve, reject) => {
      asincronico(() => {
        resolve(this.pacientes);
      });
  });}

  crear(paciente) {
    return new Promise((resolve, reject) => {
      asincronico(() => {
                
        const nuevoPaciente = {
            id: this.nextId++,
            usuario: paciente.usuario,
            nombre: paciente.nombre,
            dni: paciente.dni,
            fechaNacimiento: paciente.fechaNacimiento,
            obraSocial: paciente.obraSocial,
            plan: paciente.plan
            };
          this.pacientes.push(nuevoPaciente);
          resolve(nuevoPaciente);
      });
  });
  }
    
  buscarPorId(id) {
      return new Promise((resolve, reject) => {
          asincronico(() => {
              resolve(this.pacientes.find(p => String(p.id) === String(id)) ?? null);
          });
      });
  }

  buscarPorDni(dni) {
      return new Promise((resolve, reject) => {
          asincronico(() => {
              resolve(this.pacientes.find(p => p.dni === dni) ?? null);
          });
      });
  }

  actualizarPorId(id, datos) {
        return new Promise((resolve) => {
  asincronico(() => {

    this.buscarPorId(id).then(paciente => {

      if (!paciente || !datos) {
        return resolve(null);
      }

      if (datos.nombre) paciente.nombre = datos.nombre;
      if (datos.usuario) paciente.usuario = datos.usuario;
      if (datos.dni) paciente.dni = datos.dni;
      if (datos.fechaNacimiento) paciente.fechaNacimiento = datos.fechaNacimiento;
      if (datos.obraSocial) paciente.obraSocial = datos.obraSocial;
      if (datos.plan) paciente.plan = datos.plan;

      resolve(paciente);
    });

  });
  });
  
}
    /*
    #validarPaciente(paciente) {
        if(!(paciente instanceof Paciente)) {
            throw new UnprocessableEntityError("El paciente es inválido");
        }
    } 
    */ 

eliminarPorDni(dni) {
  return new Promise((resolve) => {
    asincronico(() => {
      this.buscarPorDni(dni).then((pacienteAEliminar) => {

        if (!pacienteAEliminar) {
          return resolve(null);
        }

        const index = this.pacientes.findIndex(p => String(p.dni) === String(dni));
        const eliminado = this.pacientes.splice(index, 1)[0];

        resolve(eliminado);
      });
    });
  });
}
  /*
     * @param {string} id
     * @param {Usuario} usuario
     * @param {string} nombre
     * @param {string} dni
     * @param {Date} fechaNacimiento
     * @param {import('./ObraSocial')} obraSocial
     * @param {import('./Plan')} plan
  */

  crear(paciente) {
    return new Promise((resolve, reject) => {
      asincronico(() => {



        const nuevoPaciente = {
          id: this.nextId++,
          usuario: paciente.usuario,
          nombre: paciente.nombre,
          dni: paciente.dni,
          fechaNacimiento: paciente.fechaNacimiento,
          obraSocial: paciente.obraSocial,
          plan: paciente.plan
        };
        this.pacientes.push(nuevoPaciente);
        resolve(nuevoPaciente);
      });
    });
  }

  buscarPorId(id) {
    return new Promise((resolve, reject) => {
      asincronico(() => {
        resolve(this.pacientes.find(p => String(p.id) === String(id)) ?? null);
      });
    });
  }

  buscarPorDni(dni) {
    return new Promise((resolve, reject) => {
      asincronico(() => {
        resolve(this.pacientes.find(p => p.dni === dni) ?? null);
      });
    });
  }

  actualizarPorId(id, datos) {
    return new Promise((resolve) => {
      asincronico(() => {

        this.buscarPorId(id).then(paciente => {

          if (!paciente || !datos) {
            return resolve(null);
          }

          if (datos.nombre) paciente.nombre = datos.nombre;
          if (datos.usuario) paciente.usuario = datos.usuario;
          if (datos.dni) paciente.dni = datos.dni;
          if (datos.fechaNacimiento) paciente.fechaNacimiento = datos.fechaNacimiento;
          if (datos.obraSocial) paciente.obraSocial = datos.obraSocial;
          if (datos.plan) paciente.plan = datos.plan;

          resolve(paciente);
        });

      });
    });

  }
  /*
  #validarPaciente(paciente) {
      if(!(paciente instanceof Paciente)) {
          throw new UnprocessableEntityError("El paciente es inválido");
      }
  } 
  */

  eliminarPorDni(dni) {
    return new Promise((resolve) => {
      asincronico(() => {
        this.buscarPorDni(dni).then((pacienteAEliminar) => {

          if (!pacienteAEliminar) {
            return resolve(null);
          }

          const index = this.pacientes.findIndex(p => p.dni === dni);
          const eliminado = this.pacientes.splice(index, 1)[0];

          resolve(eliminado);
        });
      });
    });
  }

  eliminarPorId(id) {
    return new Promise((resolve) => {
      asincronico(() => {

        const eliminado = this.pacientes.find(
          p => String(p.id) === String(id)
        );

        this.pacientes = this.pacientes.filter(
          p => String(p.id) !== String(id)
        );

      resolve(eliminado);
    });
  });
  }
}
//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
  setTimeout(callback, 500);
}

export default PacientesRepository;