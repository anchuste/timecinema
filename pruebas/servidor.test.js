import test from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { readFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { crearServidor } from '../herramientas/servidor.js';

const original = new URL('../datos/pelis.csv', import.meta.url);
const hoja = readFileSync(original, 'utf8');

// Un servidor por prueba, en un puerto libre y contra una copia de la hoja.
async function servidor(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fila8-'));
  const csv = join(dir, 'pelis.csv');
  copyFileSync(original, csv);
  const s = crearServidor({ csv }).listen(0, '127.0.0.1');
  await new Promise((r) => s.once('listening', r));
  t.after(() => { s.close(); rmSync(dir, { recursive: true, force: true }); });
  const puerto = s.address().port;

  const pedir = (metodo, ruta, { datos, cabeceras = {} } = {}) => new Promise((ok, mal) => {
    const cuerpo = datos === undefined ? undefined : JSON.stringify(datos);
    const req = request({
      host: '127.0.0.1', port: puerto, method: metodo, path: ruta,
      headers: { host: `localhost:${puerto}`, ...(cuerpo && { 'content-type': 'application/json' }), ...cabeceras },
    }, (res) => {
      let texto = '';
      res.on('data', (x) => { texto += x; });
      res.on('end', () => ok({ codigo: res.statusCode, tipo: res.headers['content-type'], texto, json: () => JSON.parse(texto) }));
    });
    req.on('error', mal);
    req.end(cuerpo);
  });
  return { pedir, puerto, leida: () => readFileSync(csv, 'utf8') };
}

const nueva = {
  id: 'prueba', titulo: 'La peli de prueba', anio: '2001',
  pais: 'Islandia', genero: 'Comedia', director: 'Nadie en concreto',
  personajes: 'Una camarera y un gnomo', argumento: 'Alguien arregla en secreto la vida de los demás',
};

test('la raíz, el editor y los estáticos', async (t) => {
  const { pedir } = await servidor(t);
  assert.equal((await pedir('GET', '/')).codigo, 200);
  for (const ruta of ['/editor', '/editor/']) {
    const r = await pedir('GET', ruta);
    assert.equal(r.codigo, 200);
    assert.match(r.texto, /<title>/);
  }
  assert.match((await pedir('GET', '/js/main.js')).tipo, /javascript/);
  assert.match((await pedir('GET', '/fuentes/chivo-latin-400-normal.woff2')).tipo, /font\/woff2/);
  assert.equal((await pedir('GET', '/no-existe.txt')).codigo, 404);
});

test('no se sale de la carpeta del proyecto', async (t) => {
  const { pedir } = await servidor(t);
  // En Windows '\' también separa carpetas: sin la comprobación, la primera daría C:\Windows\win.ini.
  const subir = '..%5C'.repeat(8);
  for (const ruta of [`/${subir}Windows%5Cwin.ini`, `/${'..%2F'.repeat(8)}etc/passwd`]) {
    assert.equal((await pedir('GET', ruta)).codigo, 404, ruta);
  }
});

test('GET /api/pelis da la hoja, los tipos y los niveles', async (t) => {
  const { pedir } = await servidor(t);
  const r = await pedir('GET', '/api/pelis');
  assert.equal(r.codigo, 200);
  const { version, cabecera, filas, tipos, niveles } = r.json();
  assert.match(version, /^[0-9a-f]{40}$/);
  assert.equal(cabecera.length, 15);
  assert.equal(filas.length, 45);
  assert.equal(tipos.lugar.nombre, 'Dónde pasa');
  assert.equal(niveles.length, 3);
});

test('crear, cambiar y borrar', async (t) => {
  const { pedir, leida } = await servidor(t);
  let { version } = (await pedir('GET', '/api/pelis')).json();

  let r = await pedir('POST', '/api/pelis', { datos: { version, peli: nueva } });
  assert.equal(r.codigo, 201);
  ({ version } = r.json());
  assert.match(leida(), /^prueba;La peli de prueba;2001;/m);

  r = await pedir('PUT', '/api/pelis/prueba', { datos: { version, peli: { ...nueva, genero: 'Drama' } } });
  assert.equal(r.codigo, 200);
  ({ version } = r.json());
  assert.match(leida(), /^prueba;La peli de prueba;2001;Islandia;Drama;/m);

  r = await pedir('DELETE', `/api/pelis/prueba?version=${version}`);
  assert.equal(r.codigo, 200);
  assert.equal(leida(), hoja);
});

test('errores: 422, 409, 404, 400 y 405 sin tocar la hoja', async (t) => {
  const { pedir, leida } = await servidor(t);
  const { version } = (await pedir('GET', '/api/pelis')).json();

  let r = await pedir('POST', '/api/pelis', { datos: { version, peli: { ...nueva, argumento: 'Se estrenó en 1994' } } });
  assert.equal(r.codigo, 422);
  assert.ok(r.json().fallos.some((f) => f.includes('lleva un año')));

  r = await pedir('POST', '/api/pelis', { datos: { version: '0'.repeat(40), peli: nueva } });
  assert.equal(r.codigo, 409);

  assert.equal((await pedir('DELETE', `/api/pelis/no-hay?version=${version}`)).codigo, 404);
  assert.equal((await pedir('POST', '/api/pelis', { cabeceras: { 'content-type': 'application/json' } })).codigo, 400);
  assert.equal((await pedir('PATCH', '/api/pelis/oz', { datos: {} })).codigo, 405);
  assert.equal(leida(), hoja);
});

test('cuerpo de más de 1 MB: 413', async (t) => {
  const { pedir, leida } = await servidor(t);
  const r = await pedir('POST', '/api/pelis', { datos: { relleno: 'x'.repeat(1.1 * 1024 * 1024) } });
  assert.equal(r.codigo, 413);
  assert.equal(leida(), hoja);
});

test('se rechaza otro host, otro origen y lo que no es JSON', async (t) => {
  const { pedir, puerto, leida } = await servidor(t);
  const { version } = (await pedir('GET', '/api/pelis')).json();
  const datos = { version, peli: nueva };

  assert.equal((await pedir('GET', '/api/pelis', { cabeceras: { host: `malo.example:${puerto}` } })).codigo, 403);
  assert.equal((await pedir('POST', '/api/pelis', { datos, cabeceras: { host: '192.168.1.20:8080' } })).codigo, 403);
  assert.equal((await pedir('POST', '/api/pelis', { datos, cabeceras: { origin: 'https://malo.example' } })).codigo, 403);
  assert.equal((await pedir('DELETE', `/api/pelis/oz?version=${version}`, { cabeceras: { origin: 'https://malo.example' } })).codigo, 403);
  assert.equal((await pedir('POST', '/api/pelis', { datos, cabeceras: { 'content-type': 'text/plain' } })).codigo, 415);
  assert.equal(leida(), hoja);

  // El propio editor sí puede.
  const r = await pedir('POST', '/api/pelis', { datos, cabeceras: { origin: `http://localhost:${puerto}` } });
  assert.equal(r.codigo, 201);
});
