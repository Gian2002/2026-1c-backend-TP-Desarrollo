const Plan = require('../domain/models/Plan.js');

class PlanRepository {

    constructor() {
        this.planes = [new Plan( 10, "Básico", null, null ),
        new Plan( 11, "Premium", null, null )];
        this.nextId = 1;
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes);
    });
    });}

    crear(plan) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                
                const nuevoPlan = {
                    id: this.nextId++,
                    nombre: plan.nombre,
                    coberturasEspecialidad: plan.coberturasEspecialidad,
                    coberturasPractica: plan.coberturasPractica
                };             
                this.planes.push(nuevoPlan);
                resolve(nuevoPlan);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes.find(p => String(p.id) === String(id)) ?? null);
            });
        });
    }

    buscarPorNombre(nombre) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.planes.find(p => p.nombre === nombre) ?? null);
            });
        });
    }
    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(plan => {

                    if (!plan || !datos) {
                        return resolve(null);
                    }

                    if (datos.nombre) plan.nombre = datos.nombre;
                    if (datos.coberturasEspecialidad) plan.coberturasEspecialidad = datos.coberturasEspecialidad;
                    if (datos.coberturasPractica) plan.coberturasPractica = datos.coberturasPractica;

                    resolve(plan);
                });
            });
        });    
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.planes.find(
                p => String(p.id) === String(id)
                );

                this.planes = this.planes.filter(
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

  module.exports = PlanRepository;