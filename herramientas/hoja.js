// Lee y guarda datos/pelis.csv para el editor. No sabe nada de HTTP: se prueba sola.
import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { leerCsv, escribirCsv, registros, aPeli, revisarPelis } from '../js/juego/pelis.js';

// tipo: 'conflicto' (la hoja cambió por fuera), 'invalida', 'no-existe' o 'bloqueada'
export class ErrorHoja extends Error {
  constructor(tipo, fallos = []) {
    super(fallos.join('\n') || tipo);
    this.tipo = tipo;
    this.fallos = fallos;
  }
}

const huella = (texto) => createHash('sha1').update(texto).digest('hex');

export function crearHoja(ruta, config) {
  let cola = Promise.resolve(); // un guardado detrás de otro

  async function leer() {
    const texto = await readFile(ruta, 'utf8');
    const [cabecera, ...filas] = leerCsv(texto);
    const columnas = cabecera.map((c) => c.trim());
    const col = (fila, nombre) => (fila[columnas.indexOf(nombre)] ?? '').trim();
    return { version: huella(texto), cabecera, columnas, filas, col };
  }

  async function cargar() {
    const h = await leer();
    return { version: h.version, cabecera: h.columnas, filas: registros(h.cabecera, h.filas) };
  }

  // Lee, comprueba la versión, aplica el cambio y escribe de golpe (temporal + renombrar).
  function guardar(version, cambio) {
    const hecho = cola.then(async () => {
      const h = await leer();
      if (h.version !== version) throw new ErrorHoja('conflicto');
      const texto = escribirCsv([h.cabecera, ...cambio(h)]);
      const temporal = `${ruta}.${process.pid}.tmp`;
      try {
        await writeFile(temporal, texto);
        await rename(temporal, ruta);
      } catch (e) {
        await rm(temporal, { force: true });
        if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw new ErrorHoja('bloqueada');
        throw e;
      }
      return huella(texto);
    });
    cola = hecho.catch(() => {});
    return hecho;
  }

  function aFila(h, registro) {
    return h.columnas.map((c) => String(registro[c] ?? '').trim());
  }

  function validar(h, fila, idAnterior) {
    const registro = Object.fromEntries(h.columnas.map((c, i) => [c, fila[i]]));
    const fallos = revisarPelis([aPeli(registro, config.tipos)], config);
    const repetido = registro.id !== idAnterior && h.filas.some((f) => h.col(f, 'id') === registro.id);
    if (repetido) fallos.push(`${registro.titulo || registro.id}: id repetido`);
    if (fallos.length) throw new ErrorHoja('invalida', fallos);
  }

  // Detrás de la última del mismo año o anterior.
  function colocar(h, filas, fila) {
    const anio = Number(fila[h.columnas.indexOf('anio')]);
    let i = filas.length;
    while (i > 0 && Number(h.col(filas[i - 1], 'anio')) > anio) i--;
    return [...filas.slice(0, i), fila, ...filas.slice(i)];
  }

  function buscar(h, id) {
    const i = h.filas.findIndex((f) => h.col(f, 'id') === id);
    if (i < 0) throw new ErrorHoja('no-existe');
    return i;
  }

  return {
    cargar,

    crear: (version, registro) => guardar(version, (h) => {
      const fila = aFila(h, registro);
      validar(h, fila, null);
      return colocar(h, h.filas, fila);
    }),

    cambiar: (version, idAnterior, registro) => guardar(version, (h) => {
      const i = buscar(h, idAnterior);
      const fila = aFila(h, registro);
      validar(h, fila, idAnterior);
      if (h.col(h.filas[i], 'anio') === h.col(fila, 'anio')) return h.filas.with(i, fila);
      return colocar(h, h.filas.toSpliced(i, 1), fila);
    }),

    borrar: (version, id) => guardar(version, (h) => h.filas.toSpliced(buscar(h, id), 1)),
  };
}
