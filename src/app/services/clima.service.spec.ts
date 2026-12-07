import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ClimaService, URL_CLIMA } from './clima.service';

describe('ClimaService', () => {
  let servicio: ClimaService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    servicio = TestBed.inject(ClimaService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('hace un GET con los parámetros y transforma la respuesta', () => {
    let clima: unknown;
    servicio.obtenerClima().subscribe((c) => (clima = c));
    const req = http.expectOne((r) => r.url === URL_CLIMA);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('current')).toBe('temperature_2m');
    req.flush({
      current: { time: '2030-01-01T12:00', temperature_2m: 21.4 },
      current_units: { temperature_2m: '°C' },
    });
    expect(clima).toEqual({ temperatura: 21.4, unidad: '°C', fecha: '2030-01-01T12:00' });
  });

  it('falla si la respuesta no tiene la estructura esperada', () => {
    let error: unknown;
    servicio.obtenerClima().subscribe({ error: (e) => (error = e) });
    http.expectOne((r) => r.url === URL_CLIMA).flush({ current: {} });
    expect(error).toBeTruthy();
  });
});
