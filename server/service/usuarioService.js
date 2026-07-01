import UsuarioRepository from '../repositories/usuarioRepository.js';
import MedicoRepository from '../repositories/medicoRepository.js';
import PacienteRepository from '../repositories/pacienteRepository.js';
import { passwordSchema } from '../validators/usuarioValidator.js';
import jwt from 'jsonwebtoken';
import AppError from '../errors/appErrors.js';

import {
    ErrorUsuarioCamposFaltantes,
    ErrorUsuarioYaExiste,
    ErrorUsuarioNoEncontrado,
    ErrorPasswordInvalida,
    ErrorLoginCamposFaltantes,
    ErrorUsuarioSinPermiso,
    ErrorRolInvalido
} from '../errors/usuarioErrors.js';

// Roles que un usuario puede auto-asignarse al registrarse. `admin` queda
// deliberadamente fuera: solo se crea por seed o por un proceso privilegiado.
const ROLES_REGISTRABLES = ['paciente', 'medico'];

class UsuarioService {

    static _instance;

    constructor({
        usuarioRepository = UsuarioRepository.instance(),
        medicoRepository = MedicoRepository.instance(),
        pacienteRepository = PacienteRepository.instance()
    } = {}) {
        this.usuarioRepository = usuarioRepository;
        this.medicoRepository = medicoRepository;
        this.pacienteRepository = pacienteRepository;
    }

    obtenerUsuarios() {
        return this.usuarioRepository.obtenerTodos();
    }

    obtenerUsuarioPorId(id, usuarioSolicitante) {
    return this.usuarioRepository.buscarPorId(id)
        .then(usuario => {
            this.validarExistencia(id, usuario);

            if (usuarioSolicitante.rol !== 'admin' &&
                String(usuario.id) !== String(usuarioSolicitante.id)) {
                throw new ErrorUsuarioSinPermiso();
            }

            return usuario;
        });
}


    validarPassword(password) {
        const resultado = passwordSchema.safeParse(password);
        if (!resultado.success) {
            throw new ErrorPasswordInvalida(resultado.error.issues);
        }
    } // Está bien que sea sincrono ya que la regex es una operación rápida y no involucra operaciones de E/S o procesos que puedan bloquear el event loop.


    crearUsuario(usuario) {

        if (!usuario || !usuario.nombreUsuario || !usuario.password || !usuario.email) {

            return Promise.reject(new ErrorUsuarioCamposFaltantes(usuario));
        }

        const rol = usuario.rol ?? 'paciente';
        if (!ROLES_REGISTRABLES.includes(rol)) {
            return Promise.reject(new ErrorRolInvalido(rol));
        }

         this.validarPassword(usuario.password);

        return this.usuarioRepository
            .buscarPorNombreUsuario(usuario.nombreUsuario)
            .then(existente => {

                if (existente) {
                    throw new ErrorUsuarioYaExiste(usuario.nombreUsuario);
                }

                return this.usuarioRepository.crear({ ...usuario, rol });
            });
    }

    actualizarUsuarioPorId(id, usuario, usuarioSolicitante) {
    return this.usuarioRepository.buscarPorId(id)
        .then(existente => {
            this.validarExistencia(id, existente);

            if (usuarioSolicitante.rol !== 'admin' &&
                String(existente.id) !== String(usuarioSolicitante.id)) {
                throw new ErrorUsuarioSinPermiso();
            }

            return this.usuarioRepository.actualizarPorId(id, usuario);
        })
        .then(usuarioActualizado =>
            this.validarExistencia(id, usuarioActualizado)
        )
        .catch(error => {
            if (error.code === 11000) {
                throw new ErrorUsuarioYaExiste(usuario.nombreUsuario);
            }
            throw error;
        });
}

    eliminarUsuarioPorId(id) {
        return this.usuarioRepository.buscarPorId(id)
            .then(usuario => {

                this.validarExistencia(id, usuario);

                return this.usuarioRepository.eliminarPorId(id);
            });
    }

    obtenerPerfilPorUsuario(id, rol) {
        if (!['medico', 'paciente'].includes(rol)) {
            return Promise.reject(new AppError(400, 'El rol debe ser medico o paciente'));
        }

        return this.usuarioRepository.buscarPorId(id)
            .then(usuario => {
                this.validarExistencia(id, usuario);

                const busqueda = rol === 'medico'
                    ? this.medicoRepository.buscarPorUsuarioId(id)
                    : this.pacienteRepository.buscarPorUsuarioId(id);

                return busqueda;
            })
            .then(perfil => {
                if (!perfil) {
                    throw new AppError(404, `No existe un perfil de ${rol} asociado al usuario ${id}`);
                }

                return {
                    usuarioId: id,
                    perfilId: perfil.id,
                    perfil: {
                        id: perfil.id,
                        nombre: perfil.nombre
                    }
                };
            });
    }

    validarExistencia(id, usuario) {

        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado(id);
        }

        return usuario;
    }

    login(email, password) {
    if (!email || !password) {
        return Promise.reject(new ErrorLoginCamposFaltantes({ email, password }));
    }

    return this.usuarioRepository.buscarPorEmail(email)
        .then(usuario => {
            if (!usuario || usuario.password !== password) {
                throw new AppError(401, 'Credenciales incorrectas');
            }

            const token = jwt.sign(
                { id: usuario.id, rol: usuario.rol, nombre: usuario.nombreUsuario },
                process.env.JWT_SECRET,
                { expiresIn: '1h' }
            );

            return { token };
        });
}


    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default UsuarioService;
