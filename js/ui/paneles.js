import { h } from './dom.js';

function abrir(titulo, textos, ...contenido) {
  const d = h('dialog', { 'aria-label': titulo },
    h('h2', {}, titulo), ...contenido,
    h('button', { class: 'suave', onclick: () => d.close() }, textos.cerrar));
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

export function abrirAyuda(textos) {
  abrir(textos.ayuda, textos, h('ol', {}, textos.ayudaPasos.map((t) => h('li', {}, t))));
}

export function abrirAjustes({ config, maximo, textos, alGuardar, alReponer }) {
  const pelis = h('input', {
    id: 'a-pelis', type: 'range', min: 3, max: Math.min(12, maximo), value: config.reto.pelis,
  });
  const cuantas = h('output', { for: 'a-pelis' }, config.reto.pelis);
  pelis.addEventListener('input', () => { cuantas.textContent = pelis.value; });

  const casilla = (id, texto, marcada) => {
    const caja = h('input', { type: 'checkbox', id, checked: marcada });
    return [caja, h('label', { class: 'casilla', for: id }, caja, texto)];
  };
  const [confirmar, filaConfirmar] = casilla('a-confirmar', textos.ajusteConfirmar, config.confirmarHueco);
  const tipos = Object.entries(config.tipos).map(([clave, t]) =>
    [clave, ...casilla(`a-${clave}`, t.nombre, t.activa)]);
  const aviso = h('p', { class: 'aviso', role: 'alert' });

  const d = abrir(textos.ajustes, textos,
    h('p', {}, textos.ajustesNota),
    h('label', { class: 'rango', for: 'a-pelis' }, textos.ajustePelis, cuantas), pelis,
    filaConfirmar,
    h('fieldset', {}, h('legend', {}, textos.ajusteTipos), tipos.map((t) => t[2])),
    aviso,
    h('button', {
      class: 'fuerte', id: 'a-guardar',
      onclick: () => {
        const marcados = Object.fromEntries(tipos.map(([clave, caja]) => [clave, caja.checked]));
        if (Object.values(marcados).filter(Boolean).length < 2) {
          aviso.textContent = textos.ajusteMinimo;
          return;
        }
        d.close();
        alGuardar({ pelis: Number(pelis.value), confirmarHueco: confirmar.checked, tipos: marcados });
      },
    }, textos.ajusteGuardar),
    h('button', { class: 'suave', onclick: () => { d.close(); alReponer(); } }, textos.ajusteReponer));
}
