import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, timeout } from 'rxjs';
import { Clima } from '../models/clima';
import { leerClima } from '../utils/clima';

/** Dirección de la API pública de Open-Meteo (no necesita clave). */
export const URL_CLIMA = 'https://api.open-meteo.com/v1/forecast';

/** Parámetros de la consulta: temperatura actual en Santiago de Chile. */
export const PARAMETROS_CLIMA = {
  latitude: '-33.45',
  longitude: '-70.67',
  current: 'temperature_2m',
  timezone: 'America/Santiago',
  temperature_unit: 'celsius',
};

/** Consulta el clima actual a una API externa mediante `HttpClient`. */
@Service()
export class ClimaService {
  /** Cliente HTTP de Angular. */
  private readonly http = inject(HttpClient);

  /**
   * Pide la temperatura actual de Santiago.
   * @returns Un Observable con el clima; falla si la API no responde en 10 s o el JSON es inválido.
   */
  obtenerClima(): Observable<Clima> {
    const params = new HttpParams({ fromObject: PARAMETROS_CLIMA });
    return this.http.get<unknown>(URL_CLIMA, { params }).pipe(timeout(10000), map(leerClima));
  }
}
