import { h, colores } from './dom.js';

export function linea({ estado, peliDe, config, textos, elegido, acciones }) {
  const jugando = estado.fase === 'jugando';
  const falladas = new Set(estado.resultados.filter((r) => !r.acierto).map((r) => r.id));
  const recien = estado.fase === 'revelada' ? estado.resultados.at(-1).id : null;

  const hueco = (i) => h('li', { class: 'hueco' },
    h('button', {
      id: `hueco-${i}`,
      class: elegido === i ? 'elegido' : null,
      'aria-label': `${elegido === i ? textos.huecoElegido : textos.hueco}: ${entre(i)}`,
      onclick: () => acciones.tocarHueco(i),
    }, elegido === i ? textos.huecoElegido : textos.hueco));

  const entre = (i) => {
    const a = estado.linea[i - 1], b = estado.linea[i];
    return [a && `después de ${peliDe(a).titulo}`, b && `antes de ${peliDe(b).titulo}`]
      .filter(Boolean).join(' y ');
  };

  const filas = estado.linea.flatMap((id, i) => {
    const p = peliDe(id);
    const clase = ['peli', falladas.has(id) && 'fallada', id === recien && 'recien'].filter(Boolean);
    return [
      jugando && hueco(i),
      h('li', { class: clase.join(' '), style: colores(p.anio, config) },
        h('b', {}, p.anio), h('span', {}, p.titulo)),
    ];
  });

  return h('section', { class: 'linea' },
    h('p', { class: 'extremo' }, textos.antigua),
    h('ol', {}, filas, jugando && hueco(estado.linea.length)),
    h('p', { class: 'extremo' }, textos.nueva));
}
