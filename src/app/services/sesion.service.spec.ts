import { TestBed } from '@angular/core/testing';
import { FichasService } from './fichas.service';
import { SesionService } from './sesion.service';

describe('SesionService', () => {
  let servicio: SesionService;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    servicio = TestBed.inject(SesionService);
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('inicia sesión como médico con la cuenta de prueba', () => {
    expect(servicio.entrar('medico@medicare.cl', 'Medico123!')).toBeTrue();
    expect(servicio.rol).toBe('medico');
    expect(servicio.esMedico).toBeTrue();
  });

  it('rechaza una clave incorrecta y no deja sesión', () => {
    expect(servicio.entrar('medico@medicare.cl', 'otra')).toBeFalse();
    expect(servicio.activa).toBeFalse();
  });

  it('no guarda la clave en la sesión', () => {
    servicio.entrar('paciente@medicare.cl', 'Paciente123!');
    const guardado = JSON.stringify({ ...sessionStorage });
    expect(guardado).not.toContain('Paciente123!');
  });

  it('un paciente registrado puede iniciar sesión', () => {
    expect(servicio.registrar('Ana Mora', 'Ana@Correo.cl', 'Clave123')).toBeTrue();
    expect(servicio.entrar('ana@correo.cl', 'Clave123')).toBeTrue();
    expect(servicio.esPaciente).toBeTrue();
    expect(servicio.nombre).toBe('Ana Mora');
  });

  it('al registrar un paciente se crean sus fichas para el panel del médico', () => {
    servicio.registrar('Maximiliano', 'maxi@correo.cl', 'Clave123');
    const fichas = TestBed.inject(FichasService);
    expect(fichas.listar('pacientes').some((f) => f.correo === 'maxi@correo.cl')).toBeTrue();
    expect(fichas.listar('usuarios').some((f) => f.correo === 'maxi@correo.cl' && f.rol === 'paciente')).toBeTrue();
  });

  it('no permite registrar un correo repetido', () => {
    expect(servicio.registrar('Otro', 'paciente@medicare.cl', 'Clave123')).toBeFalse();
  });

  it('salir borra la sesión', () => {
    servicio.entrar('paciente@medicare.cl', 'Paciente123!');
    servicio.salir();
    expect(servicio.activa).toBeFalse();
  });
});
