import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { rolGuard } from './rol.guard';
import { SesionService } from '../services/sesion.service';

describe('rolGuard', () => {
  const ruta = {} as ActivatedRouteSnapshot;
  const estado = {} as RouterStateSnapshot;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => sessionStorage.clear());

  const ejecutar = (roles: Parameters<typeof rolGuard>[0]) =>
    TestBed.runInInjectionContext(() => rolGuard(roles)(ruta, estado));

  it('redirige a /login si no hay sesión', () => {
    const resultado = ejecutar(['medico']) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/login');
  });

  it('redirige a /login si el rol no está permitido', () => {
    TestBed.inject(SesionService).entrar('paciente@medicare.cl', 'Paciente123!');
    const resultado = ejecutar(['medico']) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultado)).toBe('/login');
  });

  it('deja pasar al rol permitido', () => {
    TestBed.inject(SesionService).entrar('medico@medicare.cl', 'Medico123!');
    expect(ejecutar(['medico'])).toBeTrue();
  });
});
