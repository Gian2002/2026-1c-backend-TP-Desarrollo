export function especialidadEmbebidaDTO(
    especialidad
) {
    if (!especialidad) return null;

    return {
        id: especialidad.id,
        nombre: especialidad.nombre
    };
}

export function especialidadDTO(
    especialidad
) {
    if (!especialidad) return null;

    return {
        id: especialidad.id,
        nombre: especialidad.nombre,

        duracionTurnoEnMins:
            especialidad.duracionTurnoEnMins,

        costoConsulta:
            especialidad.costoConsulta
    };
}