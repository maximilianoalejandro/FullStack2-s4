import { Clima } from '../models/clima';

/** `HttpClient` no verifica la forma del JSON, así que se comprueba aquí. */
function objeto(valor: unknown): Record<string, unknown> {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw new Error('Se esperaba un objeto JSON.');
  }
  return valor as Record<string, unknown>;
}

/**
 * Extrae los datos útiles de la respuesta anidada de Open-Meteo.
 * @param valor Respuesta sin validar de la API.
 * @returns El clima actual.
 * @throws Error si falta algún campo o tiene un tipo inesperado.
 */
export function leerClima(valor: unknown): Clima {
  const raiz = objeto(valor);
  const actual = objeto(raiz['current']);
  const unidades = objeto(raiz['current_units']);
  const temperatura = actual['temperature_2m'];
  const unidad = unidades['temperature_2m'];
  const fecha = actual['time'];
  if (
    typeof temperatura !== 'number' ||
    !Number.isFinite(temperatura) ||
    typeof unidad !== 'string' ||
    !unidad.trim() ||
    typeof fecha !== 'string' ||
    !fecha.trim()
  ) {
    throw new Error('Respuesta meteorológica incompleta.');
  }
  return { temperatura, unidad, fecha };
}
