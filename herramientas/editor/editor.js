// Editor de datos/pelis.csv. Solo funciona con el servidor de desarrollo (npm start o Docker).
import { h } from '../../js/ui/dom.js';
import { aPeli, revisarPelis } from '../../js/juego/pelis.js';

const textos = {
  aviso: 'Ojo: añadir o borrar pelis cambia los retos diarios, también el de hoy, porque se calculan a partir de la hoja.',
  buscar: 'Buscar por título, dirección o año',
  nueva: 'Nueva peli',
  cuantas: (n, total) => (n === total ? `${total} pelis` : `${n} de ${total} pelis`),
  tituloNueva: 'Peli nueva',
  basicos: 'La peli',
  id: 'Id (sin espacios ni tildes, no se ve en el juego)',
  titulo: 'Título',
  anio: 'Año de estreno',
  nivel: (n, puntos) => `Pistas de nivel ${n} (${puntos} ${puntos === 1 ? 'punto' : 'puntos'})`,
  pista: (t) => `${t.nombre} (nivel ${t.nivel})${t.activa ? '' : ' · desactivada'}`,
  otras: 'Otras columnas',
  guardar: 'Guardar',
  borrar: 'Borrar',
  confirmarBorrar: (titulo) => `¿Borrar «${titulo}» de la hoja? Se puede recuperar con git.`,
  guardado: 'Guardado en datos/pelis.csv.',
  borrado: (titulo) => `«${titulo}» borrada.`,
  conflicto: 'La hoja ha cambiado desde que la cargaste (¿la has editado en otro programa?). No se ha guardado nada.',
  recargar: 'Recargar la hoja (lo escrito se mantiene)',
  recargada: 'Hoja recargada. Revisa y vuelve a guardar.',
  sinServidor: 'No se ha podido cargar la hoja. El editor solo funciona con npm start o docker compose up.',
  idRepetido: 'id repetido',
};

const $ = (id) => document.getElementById(id);
const llano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const fijas = ['id', 'titulo', 'anio'];

let hoja; // lo que da GET /api/pelis
let abierta = null; // id de la peli del formulario; null si es nueva

async function cargar() {
  const r = await fetch('/api/pelis');
  if (!r.ok) throw new Error(r.status);
  hoja = await r.json();
  pintarLista();
}

// ---- Lista

const buscador = h('input', { id: 'buscar', type: 'search', autocomplete: 'off', oninput: () => pintarLista() });
const contador = h('p', { class: 'nota', role: 'status' });
const lista = h('ul', {});

function pintarLista() {
  const q = llano(buscador.value.trim());
  const vistas = hoja.filas.filter((f) => llano(`${f.titulo} ${f.director} ${f.anio}`).includes(q));
  contador.textContent = textos.cuantas(vistas.length, hoja.filas.length);
  lista.replaceChildren(...vistas.map((f) => h('li', {},
    h('button', { type: 'button', 'aria-current': f.id === abierta ? 'true' : null, onclick: () => abrir(f.id) },
      h('b', {}, f.anio), ' ', f.titulo, f.director && h('small', {}, f.director)))));
}

// ---- Formulario

const ficha = $('ficha');
const avisos = h('div', { class: 'avisos', role: 'alert' });
const hecho = h('p', { class: 'hecho', role: 'status' });

function campo(columna, etiqueta, valor, largo) {
  const id = `c-${columna}`;
  const control = largo
    ? h('textarea', { id, name: columna, rows: 2 })
    : h('input', { id, name: columna, type: columna === 'anio' ? 'number' : 'text', autocomplete: 'off' });
  control.value = valor ?? '';
  return h('div', { class: 'campo' }, h('label', { for: id }, etiqueta), control);
}

function abrir(id) {
  abierta = id;
  const peli = hoja.filas.find((f) => f.id === id) ?? {};
  const { tipos, niveles, cabecera } = hoja;
  const deNivel = (n) => cabecera.filter((c) => tipos[c]?.nivel === n);
  const otras = cabecera.filter((c) => !fijas.includes(c) && !tipos[c]);

  ficha.replaceChildren(...[
    h('h2', {}, id === null ? textos.tituloNueva : peli.titulo),
    h('fieldset', {}, h('legend', {}, textos.basicos),
      campo('titulo', textos.titulo, peli.titulo),
      campo('anio', textos.anio, peli.anio),
      campo('id', textos.id, peli.id)),
    niveles.map((n, i) => h('fieldset', {}, h('legend', {}, textos.nivel(i + 1, n.puntos)),
      deNivel(i + 1).map((c) => campo(c, textos.pista(tipos[c]), peli[c], true)))),
    otras.length > 0 && h('fieldset', {}, h('legend', {}, textos.otras), otras.map((c) => campo(c, c, peli[c], true))),
    avisos,
    h('div', { class: 'botones' },
      h('button', { class: 'fuerte', type: 'submit' }, textos.guardar),
      id !== null && h('button', { class: 'suave', type: 'button', onclick: borrar }, textos.borrar)),
    hecho,
  ].flat().filter(Boolean));
  avisos.replaceChildren();
  hecho.textContent = '';
  pintarLista();
}

const leer = () => Object.fromEntries(hoja.cabecera.map((c) => [c, ficha.elements[c]?.value.trim() ?? '']));

function mostrar(...cosas) {
  hecho.textContent = '';
  avisos.replaceChildren(...cosas.filter(Boolean));
  if (cosas.length) avisos.scrollIntoView({ block: 'nearest' });
}

const listaDeFallos = (fallos) => h('ul', {}, fallos.map((f) => h('li', {}, f)));

// Lo mismo que npm run revisar, antes de molestar al servidor.
function fallosDe(peli) {
  const fallos = revisarPelis([aPeli(peli, hoja.tipos)], hoja);
  if (peli.id !== abierta && hoja.filas.some((f) => f.id === peli.id)) fallos.push(`${peli.titulo || peli.id}: ${textos.idRepetido}`);
  return fallos;
}

async function enviar(metodo, ruta, datos) {
  const r = await fetch(ruta, {
    method: metodo,
    headers: datos ? { 'content-type': 'application/json' } : {},
    body: datos && JSON.stringify(datos),
  });
  return { codigo: r.status, ...(await r.json().catch(() => ({}))) };
}

// Tras un 409: se trae la hoja nueva pero no se toca lo escrito.
function conflicto() {
  mostrar(h('p', {}, textos.conflicto), h('button', {
    class: 'suave', type: 'button',
    onclick: async () => { await cargar(); mostrar(h('p', {}, textos.recargada)); },
  }, textos.recargar));
}

async function tras(r, bien) {
  if (r.codigo === 409) return conflicto();
  if (r.codigo >= 400) return mostrar(h('p', {}, r.error ?? `Error ${r.codigo}`), r.fallos?.length > 0 && listaDeFallos(r.fallos));
  await cargar();
  bien();
}

async function guardar(ev) {
  ev.preventDefault();
  const peli = leer();
  const fallos = fallosDe(peli);
  if (fallos.length) return mostrar(listaDeFallos(fallos));
  const datos = { version: hoja.version, peli };
  const r = abierta === null
    ? await enviar('POST', '/api/pelis', datos)
    : await enviar('PUT', `/api/pelis/${encodeURIComponent(abierta)}`, datos);
  await tras(r, () => {
    abrir(peli.id);
    hecho.textContent = textos.guardado;
  });
}

async function borrar() {
  const peli = hoja.filas.find((f) => f.id === abierta);
  if (!peli || !confirm(textos.confirmarBorrar(peli.titulo))) return;
  const r = await enviar('DELETE', `/api/pelis/${encodeURIComponent(abierta)}?version=${hoja.version}`);
  await tras(r, () => {
    abrir(null);
    hecho.textContent = textos.borrado(peli.titulo);
  });
}

ficha.addEventListener('submit', guardar);
addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key === 's' && ficha.elements.length) {
    ev.preventDefault();
    ficha.requestSubmit();
  }
});

// ---- Arranque

$('aviso').textContent = textos.aviso;
$('lista').append(
  h('label', { for: 'buscar' }, textos.buscar), buscador,
  h('button', { class: 'suave', type: 'button', onclick: () => abrir(null) }, textos.nueva),
  contador, lista);

try {
  await cargar();
  abrir(null);
} catch (e) {
  console.error(e);
  $('aviso').textContent = textos.sinServidor;
}
