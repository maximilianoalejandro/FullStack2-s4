/**
 * Fecha de hoy en formato YYYY-MM-DD, según la hora local.
 * @returns Texto de fecha apto para comparar con `<input type="date">`.
 */
export function hoyISO(): string {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/**
 * Indica si la fecha cae en domingo. No se usa `new Date('YYYY-MM-DD')` para
 * evitar el desfase por zona horaria.
 * @param fechaISO Fecha en formato YYYY-MM-DD.
 * @returns `true` si es domingo; `false` si no lo es o el formato es inválido.
 */
export function esDomingo(fechaISO: string): boolean {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaISO);
  if (!partes) return false;
  return new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])).getDay() === 0;
}