import { planEmbebidoDTO } from './planDTO.js';

export function obraSocialEmbebidaDTO(obraSocial) {
    if (!obraSocial) return null;

    return {
        id: obraSocial.id,
        nombre: obraSocial.nombre
    };
}

export function obraSocialDTO(obraSocial) {
    if (!obraSocial) return null;

    return {
        id: obraSocial.id,
        nombre: obraSocial.nombre,

        planes: obraSocial.planes.map(
            planEmbebidoDTO
        )
    };
}