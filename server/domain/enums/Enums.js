/**
 * @enum {string}
 */
const EstadoTurno = Object.freeze({
  DISPONIBLE: 'DISPONIBLE',
  RESERVADO: 'RESERVADO',
  CONFIRMADO: 'CONFIRMADO',
  EN_CURSO: 'EN_CURSO',
  CANCELADO: 'CANCELADO',
  REALIZADO: 'REALIZADO',
});

/**
 * @enum {string}
 */
const NivelCobertura = Object.freeze({
  TOTAL: 'TOTAL',
  PARCIAL: 'PARCIAL',
  NO_CUBIERTA: 'NO_CUBIERTA',
});

/**
 * @enum {string}
 */
const DiaSemana = Object.freeze({
  LUNES: 'LUNES',
  MARTES: 'MARTES',
  MIERCOLES: 'MIERCOLES',
  JUEVES: 'JUEVES',
  VIERNES: 'VIERNES',
  SABADO: 'SABADO',
  DOMINGO: 'DOMINGO',
});

module.exports = {
  EstadoTurno,
  NivelCobertura,
  DiaSemana,
};
