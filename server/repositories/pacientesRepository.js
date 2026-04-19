const Paciente = require('.domain/models/Paciente.js');

export class PacientesRepository {
    constructor() {
        this.pacientes = [new Paciente( null, "Leo Messi", "35123456", new Date("1995-04-12"),
    null, null),
  new Paciente( null, "Carolina Lorenzini", "35923446", new Date("1980-04-12"),
    null, null),];
        this.nextId = 1;
    }

obtenerTodos() {
  return new Promise((resolve, reject) => {
    asincronico(() => {
      resolve(this.pacientes);
    });
  });}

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
                resolve(this.pacientes.find(p => p.id === id) ?? null);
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

    actualizarPorId(id, paciente) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const index = this.pacientes.findIndex(p => p.id === id);

                if (index === -1) {
                    resolve(null);
                } else {
                    if (paciente.nombre){
                        this.pacientes[index].nombre = paciente.nombre;
                    }
                

                if (paciente.usuario){
                        this.pacientes[index].usuario = paciente.usuario;
                    }

                if (paciente.dni){
                        this.pacientes[index].dni = paciente.dni;
                    }

                if (paciente.fechaNacimiento){
                        this.pacientes[index].fechaNacimiento = paciente.fechaNacimiento;
                    }

                if (paciente.obraSocial){
                        this.pacientes[index].obraSocial = paciente.obraSocial;
                    }

                if (paciente.plan){
                        this.pacientes[index].plan = paciente.plan;
                    }

                resolve(this.pacientes[index]);
                }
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
}

//MOCK PARA PRUEBAS INICIALES :)
   function asincronico(callback) {
  setTimeout(callback, 500);
  }