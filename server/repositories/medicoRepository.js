import Medico from '../domain/models/Medico.js';

class MedicosRepository {
    constructor() {
        this.medicos = [
            new Medico(null, "12345", "Dr.House", null, null, null, null),
            new Medico(null, "12346", "Dr.Gray", null, null, null, null)
        ];
    }

    obtenerTodos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos);
            });
        });
    }

    crear(medico) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const nuevoMedico = new Medico(medico.usuario, medico.matricula, medico.nombre, medico.especialidades, medico.practicas, medico.sedes, medico.disponibilidades);
                this.medicos.push(nuevoMedico);
                resolve(nuevoMedico);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos.find(m => String(m.id) === String(id)) ?? null);
            });
        });
    }

    buscarPorMatricula(matricula) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos.find(m => m.matricula === matricula) ?? null);
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {

                this.buscarPorId(id).then(medico => {

                    if (!medico || !datos) {
                        return resolve(null);
                    }

                    if (datos.usuario) medico.usuario = datos.usuario;
                    if (datos.matricula) medico.matricula = datos.matricula;
                    if (datos.nombre) medico.nombre = datos.nombre;
                    if (datos.especialidades) medico.especialidades = datos.especialidades;
                    if (datos.practicas) medico.practicas = datos.practicas;
                    if (datos.sedes) medico.sedes = datos.sedes;
                    if (datos.disponibilidades) medico.disponibilidades = datos.disponibilidades;

                    resolve(medico);
                });

            });
        });

    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.medicos.find(
                    m => String(m.id) === String(id)
                );

                this.medicos = this.medicos.filter(
                    m => String(m.id) !== String(id)
                );

                resolve(eliminado);
            });
        });
    }

    static _instance;

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

//MOCK PARA PRUEBAS INICIALES :)
function asincronico(callback) {
    setTimeout(callback, 500);
}

export default MedicosRepository