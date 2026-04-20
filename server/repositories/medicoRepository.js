const Medico = require('../domain/models/Medico.js');

class MedicosRepository{
    constructor(){
        this.medicos = [new Medico(15, null, 12345, "Dr.House", null, null, null, null), 
        new Medico(16, null, 12346, "Dr.Gray", null, null, null, null)];
        this.nextId = 1;
    }

    obtenerTodos(){
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos);
            });
    });}

    crear(medico) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                
                const nuevoMedico = {
                    id: this.nextId++,
                    usuario: medico.usuario,
                    matricula: medico.matricula,
                    nombre: medico.nombre,
                    especialidades: medico.especialidades,
                    practicas: medico.practicas,
                    sedes: medico.sedes,
                    disponibilidades: medico.disponibilidades
                };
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
                resolve(this.medicos.find(m => String(m.matricula) === String(matricula)) ?? null);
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

    
}

    //MOCK PARA PRUEBAS INICIALES :)
    function asincronico(callback) {
    setTimeout(callback, 500);
    }

module.exports = MedicosRepository