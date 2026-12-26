// Lee el CSV (separado por punto y coma, como lo guarda Excel en español).
export function leerCsv(texto, sep = ';') {
  const filas = [];
  let fila = [], celda = '', comillas = false;
  const s = texto.replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (comillas) {
      if (c === '"' && s[i + 1] === '"') { celda += '"'; i++; }
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === sep) { fila.push(celda); celda = ''; }
    else if (c === '\n') { fila.push(celda); filas.push(fila); fila = []; celda = ''; }
    else if (c !== '\r') celda += c;
  }
  if (celda || fila.length) { fila.push(celda); filas.push(fila); }
  return filas.filter((f) => f.some((x) => x.trim()));
}

// Lo contrario de leerCsv: comillas solo donde hacen falta.
export function escribirCsv(filas, sep = ';') {
  const celda = (x) => ([sep, '"', '\r', '\n'].some((c) => x.includes(c)) ? `"${x.replaceAll('"', '""')}"` : x);
  return filas.map((f) => `${f.map((x) => celda(String(x ?? ''))).join(sep)}\n`).join('');
}

// Una fila de la hoja como { columna: texto }.
export const registros = (cabecera, filas) =>
  filas.map((fila) => Object.fromEntries(cabecera.map((c, i) => [c.trim(), (fila[i] ?? '').trim()])));

export function aPeli(f, tipos) {
  const pistas = {};
  for (const tipo of Object.keys(tipos)) if (f[tipo]) pistas[tipo] = f[tipo];
  return { id: f.id, titulo: f.titulo, anio: Number(f.anio), pistas };
}

export function leerPelis(texto, tipos) {
  const [cabecera, ...filas] = leerCsv(texto);
  return registros(cabecera, filas).map((f) => aPeli(f, tipos));
}

const llano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Errores típicos al rellenar la hoja.
export function revisarPelis(pelis, { niveles, tipos }) {
  const fallos = [];
  const vistos = new Set();
  for (const p of pelis) {
    const di = (m) => fallos.push(`${p.titulo || p.id || '(sin título)'}: ${m}`);
    if (!p.id || !p.titulo) di('falta el id o el título');
    if (vistos.has(p.id)) di('id repetido');
    vistos.add(p.id);
    if (!Number.isInteger(p.anio) || p.anio < 1890) di('año raro');
    niveles.forEach((n, i) => {
      const hay = Object.keys(p.pistas).filter((t) => tipos[t].nivel === i + 1).length;
      if (hay < n.pistas) di(`necesita ${n.pistas} pista(s) de nivel ${i + 1} y tiene ${hay}`);
    });
    for (const [t, texto] of Object.entries(p.pistas)) {
      if (/\b(18|19|20)\d\d\b/.test(texto)) di(`la pista "${t}" lleva un año`);
      if (llano(texto).includes(llano(p.titulo))) di(`la pista "${t}" lleva el título`);
    }
  }
  return fallos;
}
