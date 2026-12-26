// Reparte los tipos de pista para que una partida no se repita.
// Hace varios repartos y se queda con el primero redondo, o con el menos malo.
export function repartir(pelis, config, azar, intentos = 80) {
  let mejor = null;
  for (let i = 0; i < intentos; i++) {
    // Las pelis con menos pistas eligen antes, que tienen menos margen.
    const orden = pelis
      .map((p, j) => ({ p, j, margen: Object.keys(p.pistas).length + azar() * 3 }))
      .sort((a, b) => a.margen - b.margen);
    const pasosPara = crearRepartidor(config, azar);
    const cartas = [];
    for (const { p, j } of orden) cartas[j] = { id: p.id, pasos: pasosPara(p) };
    const pegas = contarPegas(cartas, config);
    if (!mejor || pegas < mejor.pegas) mejor = { cartas, pegas };
    if (!pegas) break;
  }
  return mejor.cartas;
}

function contarPegas(cartas, { maximoPorTipo, maximoPorCombinacion }) {
  const usos = {};
  const combinaciones = {};
  let pegas = 0;
  for (const paso of cartas.flatMap((c) => c.pasos)) {
    const tipos = paso.pistas.map((x) => x.tipo);
    for (const t of tipos) {
      usos[t] = (usos[t] ?? 0) + 1;
      if (usos[t] > maximoPorTipo) pegas++;
    }
    if (tipos.length > 1) {
      const clave = tipos.join('+');
      combinaciones[clave] = (combinaciones[clave] ?? 0) + 1;
      if (combinaciones[clave] > maximoPorCombinacion) pegas++;
    }
  }
  return pegas;
}

function crearRepartidor({ niveles, tipos, maximoPorTipo }, azar) {
  const usos = {};
  const parejas = new Set();

  const coste = (grupo) => {
    let c = parejas.has(grupo.join('+')) && grupo.length > 1 ? 50 : 0;
    for (const t of grupo) {
      const n = usos[t] ?? 0;
      c += n * n + (n >= maximoPorTipo ? 100 : 0);
    }
    return c + azar() * 0.9;
  };

  return function pasosPara(peli) {
    return niveles
      .map((nivel, i) => {
        const hay = Object.keys(tipos)
          .filter((t) => tipos[t].activa && tipos[t].nivel === i + 1 && peli.pistas[t]);
        const grupos = combinaciones(hay, Math.min(nivel.pistas, hay.length));
        if (!grupos.length) return null;
        const elegido = grupos.map((g) => [coste(g), g]).sort((a, b) => a[0] - b[0])[0][1];
        elegido.forEach((t) => { usos[t] = (usos[t] ?? 0) + 1; });
        parejas.add(elegido.join('+'));
        return {
          puntos: nivel.puntos,
          pistas: elegido.map((tipo) => ({ tipo, texto: peli.pistas[tipo] })),
        };
      })
      .filter(Boolean);
  };
}

function combinaciones(lista, n) {
  if (n <= 0) return [];
  if (n === 1) return lista.map((x) => [x]);
  return lista.flatMap((x, i) => combinaciones(lista.slice(i + 1), n - 1).map((r) => [x, ...r]));
}
