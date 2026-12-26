// h('button', { class: 'x', onclick: f }, 'texto', otroNodo)
export function h(etiqueta, atributos = {}, ...hijos) {
  const n = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(atributos)) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.entries(v).forEach(([p, x]) => n.style.setProperty(p, x));
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...hijos.flat().filter((x) => x != null && x !== false));
  return n;
}

export function colores(anio, config) {
  const [fondo, letra] = config.decadas[Math.floor(anio / 10) * 10] ?? config.colorPorDefecto;
  return { '--fondo': fondo, '--letra': letra };
}
