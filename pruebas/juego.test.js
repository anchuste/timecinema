import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { config } from '../js/config.js';
import { leerPelis, revisarPelis, leerCsv } from '../js/juego/pelis.js';
import { retoDelDia, partidaLibre } from '../js/juego/retos.js';
import { conAjustes } from '../js/juego/ajustes.js';
import * as m from '../js/juego/motor.js';
import { hoyEn, numeroDeReto } from '../js/util/fechas.js';

const pelis = leerPelis(readFileSync(new URL('../datos/pelis.csv', import.meta.url), 'utf8'), config.tipos);
const anioDe = (id) => pelis.find((p) => p.id === id).anio;

test('la hoja de pelis no tiene errores', () => assert.deepEqual(revisarPelis(pelis, config), []));

test('el CSV admite comillas y puntos y coma dentro', () =>
  assert.deepEqual(leerCsv('a;"b;""c"""\n1;2'), [['a', 'b;"c"'], ['1', '2']]));

test('mismo año: vale a los dos lados', () => {
  const a = { x: 1939, y: 1939, z: 1950 };
  assert.ok(m.encaja(['x', 'z'], 1939, 0, (i) => a[i]));
  assert.ok(m.encaja(['x', 'z'], 1939, 1, (i) => a[i]));
  assert.ok(!m.encaja(['x', 'z'], 1939, 2, (i) => a[i]));
});

test('el reto es igual para todos y no repite pelis en la misma vuelta', () => {
  assert.deepEqual(retoDelDia(3, pelis, config), retoDelDia(3, pelis, config));
  const vuelta = Math.floor(pelis.length / (config.reto.pelis + 1));
  const ids = [];
  for (let n = 1; n <= vuelta; n++) {
    const r = retoDelDia(n, pelis, config);
    ids.push(r.inicial, ...r.cartas.map((c) => c.id));
  }
  assert.equal(new Set(ids).size, ids.length);
});

test('las pistas salen variadas durante un año', () => {
  for (let n = 1; n <= 365; n++) {
    const usos = {}, parejas = [];
    for (const c of retoDelDia(n, pelis, config).cartas) {
      assert.equal(c.pasos.length, config.niveles.length);
      c.pasos.forEach((p) => p.pistas.forEach((x) => { usos[x.tipo] = (usos[x.tipo] ?? 0) + 1; }));
      parejas.push(c.pasos[0].pistas.map((x) => x.tipo).join('+'));
    }
    for (const [t, v] of Object.entries(usos)) assert.ok(v <= config.maximoPorTipo, `reto ${n}: ${t} ${v}`);
    for (const p of parejas) {
      const veces = parejas.filter((x) => x === p).length;
      assert.ok(veces <= config.maximoPorCombinacion, `reto ${n}: ${p} sale ${veces} veces`);
    }
  }
});

test('una partida entera: la línea queda ordenada y los puntos cuadran', () => {
  let e = m.empezar(partidaLibre(42, pelis, config));
  let esperados = 0, turno = 0;
  while (e.fase !== 'fin') {
    if (turno % 2) e = m.pedirPista(e);
    const anio = anioDe(m.cartaActual(e).id);
    const huecos = [...Array(e.linea.length + 1).keys()];
    const fallar = turno % 3 === 2;
    const hueco = huecos.find((i) => m.encaja(e.linea, anio, i, anioDe) !== fallar);
    if (!fallar) esperados += m.valorActual(e);
    e = m.siguiente(m.colocar(e, hueco, anioDe));
    turno++;
  }
  const anios = e.linea.map(anioDe);
  assert.deepEqual(anios, [...anios].sort((a, b) => a - b));
  assert.equal(e.linea.length, config.reto.pelis + 1);
  assert.equal(m.puntosTotales(e), esperados);
});

test('los ajustes cambian la partida libre', () => {
  const tipos = Object.fromEntries(Object.keys(config.tipos).map((t) => [t, ['director', 'personajes'].includes(t)]));
  const r = partidaLibre(7, pelis, conAjustes(config, { pelis: 5, tipos }));
  assert.equal(r.cartas.length, 5);
  r.cartas.forEach((c) => {
    assert.ok(c.pasos.length >= 1);
    c.pasos.flatMap((p) => p.pistas).forEach((x) => assert.ok(tipos[x.tipo]));
  });
});

test('el día cambia a medianoche en Madrid', () => {
  assert.equal(hoyEn('Europe/Madrid', new Date('2026-12-25T22:59:00Z')), '2026-12-25');
  assert.equal(hoyEn('Europe/Madrid', new Date('2026-12-25T23:01:00Z')), '2026-12-26');
  assert.equal(numeroDeReto('2026-12-25', '2026-12-26'), 2);
});
