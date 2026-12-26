// Reglas del juego. No sabe nada de pantallas: recibe un estado y devuelve otro.

export function empezar(reto) {
  return { ...reto, linea: [reto.inicial], indice: 0, paso: 0, fase: 'jugando', resultados: [] };
}

export const cartaActual = (e) => e.cartas[e.indice];
export const valorActual = (e) => cartaActual(e).pasos[e.paso].puntos;
export const quedanPistas = (e) => e.paso < cartaActual(e).pasos.length - 1;
export const puntosTotales = (e) => e.resultados.reduce((s, r) => s + r.puntos, 0);
export const aciertos = (e) => e.resultados.filter((r) => r.acierto).length;

export function pedirPista(e) {
  return e.fase === 'jugando' && quedanPistas(e) ? { ...e, paso: e.paso + 1 } : e;
}

// El hueco 0 está antes de la primera peli; el último, después de la última.
export function encaja(linea, anio, hueco, anioDe) {
  const antes = hueco === 0 || anioDe(linea[hueco - 1]) <= anio;
  const despues = hueco === linea.length || anio <= anioDe(linea[hueco]);
  return antes && despues;
}

export function colocar(e, hueco, anioDe) {
  if (e.fase !== 'jugando') return e;
  const { id } = cartaActual(e);
  const anio = anioDe(id);
  const acierto = encaja(e.linea, anio, hueco, anioDe);
  let sitio = hueco;
  if (!acierto) {
    sitio = e.linea.findIndex((x) => anioDe(x) > anio);
    if (sitio < 0) sitio = e.linea.length;
  }
  return {
    ...e,
    fase: 'revelada',
    linea: [...e.linea.slice(0, sitio), id, ...e.linea.slice(sitio)],
    resultados: [...e.resultados, { id, acierto, puntos: acierto ? valorActual(e) : 0 }],
  };
}

export function siguiente(e) {
  if (e.fase !== 'revelada') return e;
  if (e.indice === e.cartas.length - 1) return { ...e, fase: 'fin' };
  return { ...e, indice: e.indice + 1, paso: 0, fase: 'jugando' };
}
