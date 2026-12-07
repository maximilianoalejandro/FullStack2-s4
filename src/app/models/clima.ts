// Interface TypeScript: forma de los datos del clima que usa MediCare.

/** Clima actual ya transformado desde la respuesta de Open-Meteo. */
export interface Clima {
  /** Temperatura actual. */
  temperatura: number;
  /** Unidad de la temperatura, por ejemplo `°C`. */
  unidad: string;
  /** Fecha y hora de la medición en formato ISO, por ejemplo `2026-05-01T14:00`. */
  fecha: string;
}
