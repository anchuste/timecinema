import { crearAzar, barajar } from '../util/azar.js';
import { repartir } from './pistas.js';

const conPistas = (pelis, tipos) =>
  pelis.filter((p) => Object.keys(p.pistas).some((t) => tipos[t].activa));

function montar(id, modo, elegidas, config, azar) {
  const [inicial, ...resto] = elegidas;
  return {
    id, modo,
    inicial: inicial.id,
    cartas: repartir(resto, config, azar),
  };
}

// Recorre la baraja entera antes de repetir peli y luego vuelve a barajar.
export function retoDelDia(numero, pelis, config) {
  const usables = conPistas(pelis, config.tipos);
  const porDia = Math.min(config.reto.pelis + 1, usables.length);
  const diasPorVuelta = Math.floor(usables.length / porDia);
  const vuelta = Math.floor((numero - 1) / diasPorVuelta);
  const puesto = (numero - 1) % diasPorVuelta;
  const baraja = barajar(usables, crearAzar(1000 + vuelta));
  const elegidas = baraja.slice(puesto * porDia, (puesto + 1) * porDia);
  return montar(`reto-${numero}`, 'reto', elegidas, config, crearAzar(numero * 7919));
}

export function partidaLibre(semilla, pelis, config) {
  const azar = crearAzar(semilla);
  const elegidas = barajar(conPistas(pelis, config.tipos), azar).slice(0, config.reto.pelis + 1);
  return montar(`libre-${semilla}`, 'libre', elegidas, config, azar);
}
