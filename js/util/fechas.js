const DIA = 86400000;

// Devuelve AAAA-MM-DD en la zona indicada, esté donde esté quien juega.
export function hoyEn(zona, ahora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zona, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(ahora);
}

export function numeroDeReto(primerDia, hoy) {
  return Math.max(1, Math.round((Date.parse(hoy) - Date.parse(primerDia)) / DIA) + 1);
}

export function fechaCorta(dia) {
  return new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', day: 'numeric', month: 'long' })
    .format(new Date(dia));
}
