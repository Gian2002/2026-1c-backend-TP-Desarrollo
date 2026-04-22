import ObraSocial from '../domain/models/ObraSocial.js';

class obraSocialRepository {
    constructor() {
        this.obraSociales = [
            new ObraSocial("OSDE", []),
            new ObraSocial("Luis Pasteur", []),
            new ObraSocial("Galeno", [])
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.obraSociales);
            });
        });
    }

    crear(obraSocial) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                  const nuevaObraSocial = new ObraSocial(
                obraSocial.nombre,
                obraSocial.planes || []
            );
                this.obraSociales.push(nuevaObrasocial);
                resolve(nuevaObrasocial);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.obraSociales.find(p => String(p.id) === String(id)) ?? null);
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(obraSocial => {

                    if (!obraSocial || !datos) {
                        return resolve(null);
                    }

                    if (datos.nombre) obraSocial.nombre = datos.nombre;
                    if (datos.plan) obraSocial.plan = datos.plan;

                    resolve(obraSocial);
                });

            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.obraSociales.find(
                    p => String(p.id) === String(id)
                );

                this.obraSociales = this.obraSociales.filter(
                    p => String(p.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }
    static _instance;

    agregarPlanAObraSocial(id, plan) {
    return new Promise((resolve) => {
        asincronico(() => {

            const obraSocial = this.obraSociales.find(
                os => String(os.id) === String(id)
            );

            if (!obraSocial) {
                return resolve(null);
            }

            obraSocial.agregarPlan(plan);

            resolve(obraSocial);
        });
    });
    }

    eliminarPlanDeObraSocial(id, planId) {
    return new Promise((resolve) => {
        asincronico(() => {

            const obraSocial = this.obraSociales.find(
                os => String(os.id) === String(id)
            );

            if (!obraSocial) {
                return resolve(null);
            }

            obraSocial.eliminarPlan(planId);

            resolve(obraSocial);
        });
    });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

//Agregar plan!! 


//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

export default obraSocialRepository;