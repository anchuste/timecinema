import { leer, guardar } from '../util/almacen.js';

export const recuperar = (id) => {
  const e = leer('partida');
  return e?.id === id ? e : null;
};

export const recordar = (estado) => {
  if (estado.modo === 'reto') guardar('partida', estado);
};

// Días seguidos terminando el reto.
export function apuntarRacha(numero) {
  const r = leer('racha', { ultimo: 0, dias: 0 });
  if (r.ultimo === numero) return r.dias;
  const dias = r.ultimo === numero - 1 ? r.dias + 1 : 1;
  guardar('racha', { ultimo: numero, dias });
  return dias;
}
