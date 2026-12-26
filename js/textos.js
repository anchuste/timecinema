// Lo que lee quien juega. Se puede cambiar o traducir sin tocar nada más.

export const textos = {
  reto: (n, fecha) => `Reto ${n}, ${fecha}`,
  libre: 'Partida libre',
  marcador: (p) => (p === 1 ? '1 punto' : `${p} puntos`),
  carta: (i, total) => `Peli ${i} de ${total}`,
  valor: (p) => (p === 1 ? 'punto' : 'puntos'),
  otraPista: (p) => `Otra pista (valdrá ${p})`,
  sinMasPistas: 'No quedan más pistas',
  antigua: 'Más antigua',
  nueva: 'Más nueva',
  hueco: 'Va aquí',
  huecoElegido: 'Confirmar aquí',
  acierto: (p) => (p === 1 ? 'Bien. Un punto.' : `Bien. ${p} puntos.`),
  fallo: 'No era ahí. Te la dejo en su sitio.',
  siguiente: 'Siguiente peli',
  verFinal: 'Ver cómo ha ido',
  resumen: (a, t) => `${a} de ${t} en su sitio`,
  veredicto: (parte) => {
    if (parte === 1) return 'Pleno. Tú tienes carné de filmoteca.';
    if (parte >= 0.75) return 'Muy bien. Se nota que te quedas a los créditos.';
    if (parte >= 0.5) return 'Bastante digno. Alguna se te ha colado.';
    if (parte > 0) return 'Hoy se te han cruzado las bobinas.';
    return 'Ni una. Eso también tiene mérito.';
  },
  copiar: 'Copiar resultado',
  copiado: 'Copiado, pégalo donde quieras',
  manana: 'El siguiente reto sale a medianoche.',
  racha: (n) => (n === 1 ? 'Primer día seguido' : `${n} días seguidos`),
  jugarLibre: 'Jugar una partida libre',
  volverAlReto: 'Volver al reto de hoy',
  compartir: ({ nombre, titulo, aciertos, total, puntos, casillas, enlace }) =>
    [`${nombre}. ${titulo}`, `${aciertos}/${total}, ${puntos} puntos`, casillas, enlace]
      .filter(Boolean)
      .join('\n'),

  ayuda: 'Cómo se juega',
  ayudaPasos: [
    'Lee las pistas de la entrada y piensa qué peli es.',
    'Toca el hueco de la línea donde crees que va, según el año en que se estrenó.',
    'Si no caes, pide otra pista. La peli pasa a valer menos.',
    'Si dos pelis son del mismo año, vale cualquier orden.',
  ],
  ajustes: 'Ajustes',
  ajustesNota: 'Para probar combinaciones. El número de pelis y las pistas solo cambian la partida libre: el reto es igual para todos.',
  ajustePelis: 'Pelis por partida',
  ajusteConfirmar: 'Pedir confirmación al colocar',
  ajusteTipos: 'Tipos de pista',
  ajusteMinimo: 'Deja al menos dos tipos de pista marcados.',
  ajusteGuardar: 'Guardar y empezar partida libre',
  ajusteReponer: 'Dejar como estaba',
  cerrar: 'Cerrar',
  error: 'No se han podido cargar las pelis. Recarga la página.',
};
