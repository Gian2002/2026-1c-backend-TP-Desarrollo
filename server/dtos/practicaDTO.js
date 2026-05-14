export function practicaEmbebidaDTO(
    practica
) {
    if (!practica) return null;

    return {
        id: practica.id,
        nombre: practica.nombre
    };
}

export function practicaDTO(
    practica
) {
    if (!practica) return null;

    return {
        id: practica.id,
        codigo: practica.codigo,
        nombre: practica.nombre,

        duracionTurnoEnMins:
            practica.duracionTurnoEnMins,

        costo: practica.costo
    };
}