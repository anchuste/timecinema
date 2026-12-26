// Servidor mínimo para probar en local: npm start
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const raiz = join(import.meta.dirname, '..');
const tipos = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.csv': 'text/csv' };
const puerto = process.env.PORT ?? 8080;

createServer(async (req, res) => {
  const ruta = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try {
    const f = join(raiz, ruta === '/' ? 'index.html' : ruta);
    const datos = await readFile(f);
    res.writeHead(200, { 'content-type': `${tipos[extname(f)] ?? 'text/plain'}; charset=utf-8` });
    res.end(datos);
  } catch {
    res.writeHead(404).end('No está');
  }
}).listen(puerto, () => console.log(`http://localhost:${puerto}`));
