import { h, colores } from './dom.js';
import { cartaActual, valorActual, quedanPistas } from '../juego/motor.js';

// La entrada de cine: con pistas mientras se juega, cortada al descubrir la peli.
export function entrada({ estado, peli, config, textos, acciones }) {
  return estado.fase === 'revelada'
    ? descubierta({ estado, peli, config, textos, acciones })
    : conPistas({ estado, config, textos, acciones });
}

function conPistas({ estado, config, textos, acciones }) {
  const { pasos } = cartaActual(estado);
  const vistas = pasos.slice(0, estado.paso + 1).flatMap((p) => p.pistas);
  const nuevas = estado.paso ? pasos[estado.paso].pistas.length : 0;
  const valor = valorActual(estado);
  return h('article', { class: 'entrada' },
    h('div', { class: 'cuerpo' },
      h('p', { class: 'orden' }, textos.carta(estado.indice + 1, estado.cartas.length)),
      h('dl', {}, vistas.map((p, i) =>
        h('div', { class: i >= vistas.length - nuevas ? 'nueva' : null, 'data-tipo': p.tipo },
          h('dt', {}, config.tipos[p.tipo].nombre), h('dd', {}, p.texto)))),
      quedanPistas(estado)
        ? h('button', { id: 'otra-pista', class: 'suave', onclick: acciones.pedirPista },
          textos.otraPista(pasos[estado.paso + 1].puntos))
        : h('p', { class: 'nota' }, textos.sinMasPistas)),
    h('div', { class: 'talon' }, h('strong', {}, valor), h('span', {}, textos.valor(valor))));
}

function descubierta({ estado, peli, config, textos, acciones }) {
  const r = estado.resultados.at(-1);
  const ultima = estado.indice === estado.cartas.length - 1;
  return h('article', { class: 'entrada descubierta', style: colores(peli.anio, config) },
    h('div', { class: 'cuerpo' },
      h('p', { class: 'orden', role: 'status' }, r.acierto ? textos.acierto(r.puntos) : textos.fallo),
      h('h2', {}, peli.titulo),
      h('button', { id: 'siguiente', class: 'fuerte', onclick: acciones.siguiente },
        ultima ? textos.verFinal : textos.siguiente)),
    h('div', { class: 'talon' }, h('strong', {}, peli.anio)));
}
