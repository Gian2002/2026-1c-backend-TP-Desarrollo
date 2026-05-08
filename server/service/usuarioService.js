import UsuarioRepository from '../repositories/usuarioRepository.js';

import {
    ErrorUsuarioCamposFaltantes,
    ErrorUsuarioYaExiste,
    ErrorUsuarioNoEncontrado,
    ErrorPasswordInvalida
} from '../errors/usuarioErrors.js';

class UsuarioService {

    static _instance;

    constructor({
        usuarioRepository = UsuarioRepository.instance()
    } = {}) {
        this.usuarioRepository = usuarioRepository;
    }

    obtenerUsuarios() {
        return this.usuarioRepository.obtenerTodos();
    }

    obtenerUsuarioPorId(id) {
        return this.usuarioRepository.buscarPorId(id)
            .then(usuario => this.validarExistencia(id, usuario));
    }

    validarPassword(password) {

    const regex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/;

    if (!regex.test(password)) {
        throw new ErrorPasswordInvalida();
    }
    }

    crearUsuario(usuario) {

        if (!usuario ||
            !usuario.nombreUsuario ||
            !usuario.password) {

            throw new ErrorUsuarioCamposFaltantes(usuario);
        }

         this.validarPassword(usuario.password);

        return this.usuarioRepository
            .buscarPorNombreUsuario(usuario.nombreUsuario)
            .then(existente => {

                if (existente) {
                    throw new ErrorUsuarioYaExiste(usuario.nombreUsuario);
                }

                return this.usuarioRepository.crear(usuario);
            });
    }

    actualizarUsuarioPorId(id, usuario) {
        return this.usuarioRepository
            .actualizarPorId(id, usuario)
            .then(usuario => this.validarExistencia(id, usuario));
    }

    eliminarUsuarioPorId(id) {
        return this.usuarioRepository.buscarPorId(id)
            .then(usuario => {

                this.validarExistencia(id, usuario);

                return this.usuarioRepository.eliminarPorId(id);
            });
    }

    validarExistencia(id, usuario) {

        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado(id);
        }

        return usuario;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default UsuarioService;