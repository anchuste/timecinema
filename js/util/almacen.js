// El navegador puede negar el almacenamiento. Si pasa, se juega igual, sin recordar.
const PREFIJO = 'fila8:';

export function leer(clave, porDefecto = null) {
  try {
    return JSON.parse(localStorage.getItem(PREFIJO + clave)) ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

export function guardar(clave, valor) {
  try {
    localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
  } catch { /* sin memoria */ }
}
