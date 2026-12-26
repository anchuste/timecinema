import { config } from './config.js';
import { textos } from './textos.js';
import { leerPelis, revisarPelis } from './juego/pelis.js';
import { retoDelDia, partidaLibre } from './juego/retos.js';
import * as motor from './juego/motor.js';
import { recuperar, recordar, apuntarRacha } from './juego/progreso.js';
import { leerAjustes, guardarAjustes, conAjustes } from './juego/ajustes.js';
import { hoyEn, numeroDeReto, fechaCorta } from './util/fechas.js';
import { entrada } from './ui/entrada.js';
import { linea } from './ui/linea.js';
import { final } from './ui/final.js';
import { abrirAyuda, abrirAjustes } from './ui/paneles.js';

const $ = (id) => document.getElementById(id);
const hoy = hoyEn(config.reto.zonaHoraria);
const numero = numeroDeReto(config.reto.primerDia, hoy);

let pelis, porId, estado, elegido, activa;
const peliDe = (id) => porId.get(id);
const anioDe = (id) => peliDe(id).anio;

function poner(nuevo, foco) {
  estado = nuevo;
  elegido = null;
  recordar(estado);
  pintar(foco);
}

const acciones = {
  pedirPista: () => poner(motor.pedirPista(estado), 'otra-pista'),
  siguiente: () => { poner(motor.siguiente(estado)); scrollTo({ top: 0 }); },
  tocarHueco(i) {
    if (activa.confirmarHueco && elegido !== i) {
      elegido = i;
      pintarLinea();
      return $(`hueco-${i}`).focus({ preventScroll: true });
    }
    poner(motor.colocar(estado, i, anioDe), 'siguiente');
    document.querySelector('.recien')?.scrollIntoView({ block: 'nearest' });
  },
  libre() {
    poner(motor.empezar(partidaLibre(Math.floor(Math.random() * 1e9), pelis, activa)));
    scrollTo({ top: 0 });
  },
  reto() {
    const id = `reto-${numero}`;
    const guardada = recuperar(id);
    const sirve = guardada && [guardada.inicial, ...guardada.cartas.map((c) => c.id)].every((x) => porId.has(x));
    poner(sirve ? guardada : motor.empezar(retoDelDia(numero, pelis, config)));
    scrollTo({ top: 0 });
  },
};

function pintar(foco) {
  const titulo = estado.modo === 'reto' ? textos.reto(numero, fechaCorta(hoy)) : textos.libre;
  $('titulo').textContent = titulo;
  $('marcador').textContent = textos.marcador(motor.puntosTotales(estado));
  const comun = { estado, config: activa, textos, acciones };
  $('carta').replaceChildren(estado.fase === 'fin'
    ? final({ ...comun, titulo, racha: estado.modo === 'reto' ? apuntarRacha(numero) : null })
    : entrada({ ...comun, peli: peliDe(motor.cartaActual(estado).id) }));
  pintarLinea();
  if (foco) $(foco)?.focus({ preventScroll: true });
}

function pintarLinea() {
  $('linea').replaceChildren(linea({ estado, config: activa, textos, acciones, peliDe, elegido }));
}

function prepararMenu() {
  document.title = config.nombre;
  $('nombre').textContent = config.nombre;
  $('b-ayuda').onclick = () => abrirAyuda(textos);
  $('b-ajustes').hidden = !config.panelDeAjustes;
  $('b-ajustes').onclick = () => abrirAjustes({
    config: activa, maximo: pelis.length - 1, textos,
    alGuardar(a) { guardarAjustes(a); activa = conAjustes(config, a); acciones.libre(); },
    alReponer() { guardarAjustes({}); activa = config; pintar(); },
  });
}

try {
  const r = await fetch('datos/pelis.csv');
  if (!r.ok) throw new Error(`pelis.csv: ${r.status}`);
  pelis = leerPelis(await r.text(), config.tipos);
  revisarPelis(pelis, config).forEach((f) => console.warn(f));
  porId = new Map(pelis.map((p) => [p.id, p]));
  activa = conAjustes(config, leerAjustes());
  prepararMenu();
  acciones.reto();
} catch (e) {
  console.error(e);
  $('carta').textContent = textos.error;
}
