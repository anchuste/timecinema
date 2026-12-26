// Todo lo que se puede tocar sin saber programar está aquí.
// Las pelis van en datos/pelis.csv y las frases de la interfaz en js/textos.js.

export const config = {
  nombre: 'Fila 8',
  enlace: '', // si se rellena, sale al final del resultado compartido

  reto: {
    primerDia: '2026-12-25', // el día del reto número 1
    zonaHoraria: 'Europe/Madrid', // a medianoche de aquí cambia el reto
    pelis: 8, // sin contar la que ya sale colocada
  },

  // De más difícil a más fácil. "pistas" es cuántas salen a la vez.
  niveles: [
    { puntos: 3, pistas: 2 },
    { puntos: 2, pistas: 1 },
    { puntos: 1, pistas: 1 },
  ],

  // "nivel" es la posición en la lista de arriba (1 = difícil).
  // La clave tiene que ser igual que la columna de pelis.csv.
  tipos: {
    pais: { nombre: 'País', nivel: 1, activa: true },
    genero: { nombre: 'Género', nivel: 1, activa: true },
    lugar: { nombre: 'Dónde pasa', nivel: 1, activa: true },
    premio: { nombre: 'Premios', nivel: 1, activa: true },
    curiosidad: { nombre: 'Curiosidad', nivel: 1, activa: true },
    director: { nombre: 'Dirección', nivel: 2, activa: true },
    reparto: { nombre: 'Reparto', nivel: 2, activa: true },
    basada: { nombre: 'De dónde sale', nivel: 2, activa: true },
    personajes: { nombre: 'Personajes', nivel: 3, activa: true },
    frase: { nombre: 'Se dice en ella', nivel: 3, activa: true },
    argumento: { nombre: 'Va de esto', nivel: 3, activa: true },
    emojis: { nombre: 'En emojis', nivel: 3, activa: true },
  },

  // Veces que puede salir el mismo tipo de pista en una partida.
  maximoPorTipo: 4,
  // Veces que puede salir la misma combinación, por ejemplo país + género.
  maximoPorCombinacion: 2,

  confirmarHueco: true, // false = se coloca al primer toque
  partidaLibre: true, // partidas sueltas, además del reto
  panelDeAjustes: true, // quitar cuando se publique de verdad

  // Color de cada década: fondo y letra.
  decadas: {
    1930: ['#c9c5c1', '#1d1a19'],
    1940: ['#a9a5a3', '#1d1a19'],
    1950: ['#f1ede9', '#1d1a19'],
    1960: ['#f2c12e', '#2b1a00'],
    1970: ['#e8702a', '#2b0f00'],
    1980: ['#ff5fa2', '#33001a'],
    1990: ['#35b8a6', '#00231f'],
    2000: ['#6fa8ff', '#00173d'],
    2010: ['#b79bff', '#1c0a47'],
    2020: ['#ff8f7a', '#3a0a00'],
  },
  colorPorDefecto: ['#ffffff', '#1d1a19'],
};
