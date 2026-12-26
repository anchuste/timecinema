// Comprueba datos/pelis.csv: npm run revisar
import { readFileSync } from 'node:fs';
import { config } from '../js/config.js';
import { leerPelis, revisarPelis } from '../js/juego/pelis.js';

const pelis = leerPelis(readFileSync(new URL('../datos/pelis.csv', import.meta.url), 'utf8'), config.tipos);
const fallos = revisarPelis(pelis, config);
fallos.forEach((f) => console.log(`- ${f}`));
console.log(`${pelis.length} pelis, ${fallos.length} cosas que mirar`);
process.exitCode = fallos.length ? 1 : 0;
