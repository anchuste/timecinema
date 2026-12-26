import { h } from './dom.js';
import { aciertos, puntosTotales } from '../juego/motor.js';

export function final({ estado, titulo, racha, config, textos, acciones }) {
  const total = estado.cartas.length;
  const bien = aciertos(estado);
  const puntos = puntosTotales(estado);
  const mensaje = textos.compartir({
    nombre: config.nombre, titulo, aciertos: bien, total, puntos, enlace: config.enlace,
    casillas: estado.resultados.map((r) => (r.acierto ? '🟩' : '🟥')).join(''),
  });

  const copiar = async (ev) => {
    const boton = ev.currentTarget;
    try {
      await navigator.clipboard.writeText(mensaje);
      boton.textContent = textos.copiado;
    } catch {
      const caja = h('textarea', { id: 'resultado', readonly: true, rows: 4 });
      caja.value = mensaje;
      boton.replaceWith(caja);
      caja.select();
    }
  };

  return h('article', { class: 'entrada final' },
    h('div', { class: 'cuerpo' },
      h('p', { class: 'orden' }, titulo),
      h('h2', {}, textos.resumen(bien, total)),
      h('p', {}, textos.veredicto(bien / total)),
      h('p', { class: 'marcas', 'aria-hidden': 'true' },
        estado.resultados.map((r) => h('i', { class: r.acierto ? 'bien' : 'mal' }))),
      racha && h('p', { class: 'nota' }, `${textos.racha(racha)}. ${textos.manana}`),
      h('button', { id: 'copiar', class: 'fuerte', onclick: copiar }, textos.copiar),
      config.partidaLibre && h('button', { id: 'libre', class: 'suave', onclick: acciones.libre }, textos.jugarLibre),
      estado.modo === 'libre' && h('button', { id: 'al-reto', class: 'suave', onclick: acciones.reto }, textos.volverAlReto)),
    h('div', { class: 'talon' }, h('strong', {}, puntos), h('span', {}, textos.valor(puntos))));
}
