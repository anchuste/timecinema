import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { config } from '../js/config.js';
import { leerCsv, escribirCsv, leerPelis, revisarPelis } from '../js/juego/pelis.js';
import { crearHoja } from '../herramientas/hoja.js';

const original = new URL('../datos/pelis.csv', import.meta.url);
const hoja = readFileSync(original, 'utf8');

test('leer y escribir la hoja la deja idéntica', () => assert.equal(escribirCsv(leerCsv(hoja)), hoja));

test('punto y coma, comillas y saltos de línea sobreviven', () => {
  const filas = [['id', 'frase'], ['x', 'Dijo "vale; adiós"\ny se fue']];
  assert.deepEqual(leerCsv(escribirCsv(filas)), filas);
});

// Cada prueba trabaja sobre una copia de la hoja.
function copia(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fila8-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const ruta = join(dir, 'pelis.csv');
  copyFileSync(original, ruta);
  const leida = () => readFileSync(ruta, 'utf8');
  const sinFallos = () => assert.deepEqual(revisarPelis(leerPelis(leida(), config.tipos), config), []);
  return { ruta, leida, sinFallos, h: crearHoja(ruta, config) };
}

// Inventada, para que no choque nunca con una de verdad.
const nueva = {
  id: 'prueba', titulo: 'La peli de prueba', anio: '2001',
  pais: 'Islandia', genero: 'Comedia', director: 'Nadie en concreto',
  personajes: 'Una camarera y un gnomo', argumento: 'Alguien arregla en secreto la vida de los demás',
};
const lineas = (texto) => texto.split('\n');
const cambiadas = (a, b) => lineas(b).filter((l) => !lineas(a).includes(l));

test('cargar da la versión y todas las filas', async (t) => {
  const { h } = copia(t);
  const { version, cabecera, filas } = await h.cargar();
  assert.match(version, /^[0-9a-f]{40}$/);
  assert.equal(cabecera[0], 'id');
  assert.equal(filas.length, 45);
  assert.equal(filas.find((f) => f.id === 'casablanca').anio, '1942');
});

test('alta: va detrás de las del mismo año', async (t) => {
  const { h, leida, sinFallos } = copia(t);
  const { version } = await h.cargar();
  const otra = await h.crear(version, nueva);
  assert.notEqual(otra, version);
  const ids = (await h.cargar()).filas.map((f) => f.id);
  const de2001 = (await h.cargar()).filas.filter((f) => f.anio === '2001').map((f) => f.id);
  assert.equal(de2001.at(-1), 'prueba');
  assert.equal(ids.length, 46);
  sinFallos();
  assert.equal(cambiadas(hoja, leida()).length, 1);
});

test('editar una celda cambia solo esa línea', async (t) => {
  const { h, leida, sinFallos } = copia(t);
  const { version, filas } = await h.cargar();
  const marshall = filas.find((f) => f.id === 'marshall');
  await h.cambiar(version, 'marshall', { ...marshall, curiosidad: 'Otra curiosidad cualquiera' });
  const [linea] = cambiadas(hoja, leida());
  assert.match(linea, /^marshall;.*Otra curiosidad cualquiera/);
  assert.equal(cambiadas(hoja, leida()).length, 1);
  assert.equal(lineas(leida()).indexOf(linea), lineas(hoja).findIndex((l) => l.startsWith('marshall;')));
  sinFallos();
});

test('guardar sin cambios deja el archivo idéntico', async (t) => {
  const { h, leida } = copia(t);
  const { version, filas } = await h.cargar();
  await h.cambiar(version, 'marshall', filas.find((f) => f.id === 'marshall'));
  assert.equal(leida(), hoja);
});

test('cambiar el año mueve la fila', async (t) => {
  const { h, sinFallos } = copia(t);
  const { version, filas } = await h.cargar();
  await h.cambiar(version, 'marshall', { ...filas.find((f) => f.id === 'marshall'), anio: '1963' });
  const despues = (await h.cargar()).filas;
  const i = despues.findIndex((f) => f.id === 'marshall');
  assert.equal(despues[i - 1].anio, '1963');
  assert.ok(Number(despues[i + 1].anio) > 1963);
  sinFallos();
});

test('cambiar el id', async (t) => {
  const { h, sinFallos } = copia(t);
  const { version, filas } = await h.cargar();
  await h.cambiar(version, 'marshall', { ...filas.find((f) => f.id === 'marshall'), id: 'mister' });
  const ids = (await h.cargar()).filas.map((f) => f.id);
  assert.ok(ids.includes('mister') && !ids.includes('marshall'));
  sinFallos();
});

test('borrar quita solo esa fila', async (t) => {
  const { h, leida, sinFallos } = copia(t);
  const { version } = await h.cargar();
  await h.borrar(version, 'oz');
  assert.equal(leida(), lineas(hoja).filter((l) => !l.startsWith('oz;')).join('\n'));
  sinFallos();
});

// Lo que se rechaza no toca el archivo.
async function rechaza(t, operacion, tipo, fallo) {
  const { h, leida } = copia(t);
  const actual = await h.cargar();
  await assert.rejects(operacion(h, actual), (e) => {
    assert.equal(e.tipo, tipo);
    if (fallo) assert.ok(e.fallos.some((f) => f.includes(fallo)), e.fallos.join(' | '));
    return true;
  });
  assert.equal(leida(), hoja);
}

test('id repetido', (t) => rechaza(t, (h, { version }) => h.crear(version, { ...nueva, id: 'oz' }), 'invalida', 'id repetido'));

test('cambiar a un id que ya existe', (t) => rechaza(t, (h, { version, filas }) =>
  h.cambiar(version, 'marshall', { ...filas.find((f) => f.id === 'marshall'), id: 'oz' }), 'invalida', 'id repetido'));

test('pista con un año', (t) => rechaza(t, (h, { version }) =>
  h.crear(version, { ...nueva, argumento: 'Se estrenó en 1994' }), 'invalida', 'lleva un año'));

test('faltan pistas de nivel 1', (t) => rechaza(t, (h, { version }) =>
  h.crear(version, { ...nueva, genero: '' }), 'invalida', 'nivel 1'));

test('versión antigua: conflicto', (t) => rechaza(t, (h) => h.crear('0'.repeat(40), nueva), 'conflicto'));

test('id que no existe', (t) => rechaza(t, (h, { version }) => h.borrar(version, 'no-hay'), 'no-existe'));

test('dos guardados seguidos con la misma versión: el segundo es conflicto', async (t) => {
  const { h } = copia(t);
  const { version } = await h.cargar();
  const [a, b] = await Promise.allSettled([h.crear(version, nueva), h.borrar(version, 'oz')]);
  assert.equal(a.status, 'fulfilled');
  assert.equal(b.reason.tipo, 'conflicto');
});
