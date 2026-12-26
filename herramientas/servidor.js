// Servidor mínimo para probar en local: npm start
// También sirve el editor de pelis en /editor. Solo existe aquí: la web publicada no lo tiene.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { extname, join, posix, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { config } from '../js/config.js';
import { crearHoja, ErrorHoja } from './hoja.js';

const raiz = join(import.meta.dirname, '..');
const tipos = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.csv': 'text/csv',
  '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml',
};
const codigos = { conflicto: 409, invalida: 422, 'no-existe': 404, bloqueada: 500 };
const avisos = {
  conflicto: 'La hoja ha cambiado desde que la cargaste.',
  'no-existe': 'Esa peli ya no está en la hoja.',
  bloqueada: 'La hoja está bloqueada por otro programa (¿abierta en Excel?). Ciérrala y vuelve a guardar.',
};
const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAXIMO = 1024 * 1024;

const json = (res, codigo, datos) =>
  res.writeHead(codigo, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(datos));

async function cuerpo(req) {
  let texto = '';
  for await (const trozo of req) {
    texto += trozo;
    if (texto.length > MAXIMO) throw Object.assign(new Error('demasiado grande'), { codigo: 413 });
  }
  try {
    return JSON.parse(texto);
  } catch {
    throw Object.assign(new Error('JSON no válido'), { codigo: 400 });
  }
}

export function crearServidor({ csv = join(raiz, 'datos/pelis.csv') } = {}) {
  const hoja = crearHoja(csv, config);

  // Solo desde esta máquina, y las escrituras solo desde la propia página del editor.
  async function api(req, res, ruta, url) {
    const host = req.headers.host ?? '';
    if (!local.test(host)) return json(res, 403, { error: 'Solo desde esta máquina.' });
    const id = ruta.slice('/api/pelis/'.length);

    if (req.method === 'GET' && !id) {
      return json(res, 200, { ...(await hoja.cargar()), tipos: config.tipos, niveles: config.niveles });
    }
    if (req.headers.origin && req.headers.origin !== `http://${host}`) {
      return json(res, 403, { error: 'Origen no permitido.' });
    }
    if (req.method === 'DELETE' && id) {
      return json(res, 200, { version: await hoja.borrar(url.searchParams.get('version'), id) });
    }
    const escribe = (req.method === 'POST' && !id) || (req.method === 'PUT' && id);
    if (!escribe) return json(res, 405, { error: 'Método no permitido.' });
    if (!(req.headers['content-type'] ?? '').startsWith('application/json')) {
      return json(res, 415, { error: 'Hace falta JSON.' });
    }
    const { version, peli } = await cuerpo(req);
    if (req.method === 'POST') return json(res, 201, { version: await hoja.crear(version, peli) });
    return json(res, 200, { version: await hoja.cambiar(version, id, peli) });
  }

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      // posix: en Windows, normalize('/') daría '\' y la raíz salía 404.
      const ruta = posix.normalize(decodeURIComponent(url.pathname));
      if (ruta === '/api/pelis' || ruta.startsWith('/api/pelis/')) {
        try {
          return await api(req, res, ruta, url);
        } catch (e) {
          if (e instanceof ErrorHoja) return json(res, codigos[e.tipo], { error: avisos[e.tipo] ?? e.tipo, fallos: e.fallos });
          if (e.codigo) return json(res, e.codigo, { error: e.message });
          console.error(e);
          return json(res, 500, { error: 'Algo ha fallado en el servidor.' });
        }
      }
      const editor = ruta === '/editor' || ruta === '/editor/';
      const f = join(raiz, ruta === '/' ? 'index.html' : editor ? 'herramientas/editor/index.html' : ruta);
      if (!f.startsWith(raiz + sep)) throw new Error('fuera de la carpeta'); // en Windows '\' también separa
      const datos = await readFile(f);
      res.writeHead(200, { 'content-type': `${tipos[extname(f)] ?? 'text/plain'}; charset=utf-8` });
      res.end(datos);
    } catch {
      if (!res.headersSent) res.writeHead(404).end('No está');
    }
  });
}

// Solo escucha si se lanza directamente (npm start), no al importarlo en las pruebas.
if (process.argv[1] && pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url) {
  const puerto = process.env.PORT ?? 8080;
  // Solo esta máquina. En Docker se pone HOST=0.0.0.0 y el puerto se publica en 127.0.0.1.
  const host = process.env.HOST ?? '127.0.0.1';
  crearServidor().listen(puerto, host, () => console.log(`http://localhost:${puerto}`));
}
