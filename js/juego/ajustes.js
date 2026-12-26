import { leer, guardar } from '../util/almacen.js';

// Cambios hechos desde el panel, encima de lo que diga config.js.
export const leerAjustes = () => leer('ajustes', {});
export const guardarAjustes = (a) => guardar('ajustes', a);

export function conAjustes(config, a) {
  const tipos = Object.fromEntries(Object.entries(config.tipos).map(([clave, t]) =>
    [clave, { ...t, activa: a.tipos?.[clave] ?? t.activa }]));
  return {
    ...config,
    tipos,
    confirmarHueco: a.confirmarHueco ?? config.confirmarHueco,
    reto: { ...config.reto, pelis: a.pelis ?? config.reto.pelis },
  };
}
