export function sedeEmbebidaDTO(sede) {
    if (!sede) return null;

    return {
        id: sede.id,
        nombre: sede.nombre
    };
}

export function sedeDTO(sede) {
    if (!sede) return null;

    return {
        id: sede.id,
        nombre: sede.nombre,
        direccion: sede.direccion
    };
}