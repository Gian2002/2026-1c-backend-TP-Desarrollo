export function usuarioDTO(usuario) {
    if (!usuario) return null;
    return {
        id: usuario.id,
        nombreUsuario: usuario.nombreUsuario,
        email: usuario.email
    };
}