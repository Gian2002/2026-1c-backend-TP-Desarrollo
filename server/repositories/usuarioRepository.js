import Usuario from '../domain/models/Usuario.js';

class UsuarioRepository {
    constructor() {
        this.usuarios = [
            new Usuario('user12345', '1234'),
            new Usuario('admin', 'admin')
        ];
    }

    obtenerTodos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.usuarios);
            });
        });
    }

    crear(usuario) {
        return new Promise((resolve) => {
            asincronico(() => {
                const nuevoUsuario = new Usuario(
                    usuario.nombreUsuario,
                    usuario.password
                );

                this.usuarios.push(nuevoUsuario);

                resolve(nuevoUsuario);
            });
        });
    }

    buscarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(
                    this.usuarios.find(u => u.id === id) ?? null
                );
            });
        });
    }

    buscarPorNombreUsuario(nombreUsuario) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(
                    this.usuarios.find(
                        u => u.toJSON().nombreUsuario.toLowerCase() === nombreUsuario.toLowerCase()
                    ) ?? null
                );
            });
        });
    }

    actualizarPorId(id, datos) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorId(id).then(usuario => {

                    if (!usuario || !datos) {
                        return resolve(null);
                    }

                    usuario.actualizar(datos);

                    resolve(usuario);
                });
            });
        });
    }

    eliminarPorId(id) {
        return new Promise((resolve) => {
            asincronico(() => {

                const eliminado = this.usuarios.find(u => u.id === id);

                this.usuarios = this.usuarios.filter(u => u.id !== id);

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

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default UsuarioRepository;