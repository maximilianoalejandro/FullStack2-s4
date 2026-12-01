import { TestBed } from '@angular/core/testing';
import { FichasService } from './fichas.service';

describe('FichasService', () => {
  let servicio: FichasService;

  beforeEach(() => {
    localStorage.clear();
    servicio = TestBed.inject(FichasService);
  });

  afterEach(() => localStorage.clear());

  it('parte con las fichas de ejemplo', () => {
    expect(servicio.listar('pacientes').length).toBe(2);
    expect(servicio.listar('usuarios').length).toBe(2);
  });

  it('crea una ficha con el siguiente id y el correo en minúsculas', () => {
    expect(servicio.guardar('pacientes', { nombre: ' Ana ', correo: 'ANA@Correo.cl' })).toBeTrue();
    const ana = servicio.listar('pacientes').find((f) => f.id === 3);
    expect(ana?.nombre).toBe('Ana');
    expect(ana?.correo).toBe('ana@correo.cl');
  });

  it('rechaza un correo repetido', () => {
    expect(servicio.guardar('pacientes', { nombre: 'Otra', correo: 'josefa@ejemplo.cl' })).toBeFalse();
  });

  it('permite editar una ficha conservando su propio correo', () => {
    expect(servicio.guardar('pacientes', { id: 2, nombre: 'Josefa A.', correo: 'josefa@ejemplo.cl' })).toBeTrue();
    expect(servicio.listar('pacientes').find((f) => f.id === 2)?.nombre).toBe('Josefa A.');
  });

  it('elimina una ficha', () => {
    servicio.eliminar('usuarios', 1);
    expect(servicio.listar('usuarios').some((f) => f.id === 1)).toBeFalse();
  });
});
