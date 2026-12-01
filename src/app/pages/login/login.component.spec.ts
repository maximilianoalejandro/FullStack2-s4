import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login.component';
import { SesionService } from '../../services/sesion.service';

describe('Login (formulario reactivo)', () => {
  let fixture: ComponentFixture<Login>;
  let componente: Login;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Login);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('el formulario vacío es inválido', () => {
    expect(componente.formulario.valid).toBeFalse();
  });

  it('detecta un correo con formato incorrecto', () => {
    componente.formulario.controls.correo.setValue('sin-arroba');
    expect(componente.formulario.controls.correo.hasError('email')).toBeTrue();
  });

  it('"Usar cuenta" rellena los campos con la cuenta de prueba', () => {
    componente.usarCuenta('medico');
    expect(componente.formulario.getRawValue()).toEqual({
      correo: 'medico@medicare.cl',
      clave: 'Medico123!',
    });
  });

  it('muestra error con credenciales incorrectas y no inicia sesión', () => {
    componente.formulario.setValue({ correo: 'medico@medicare.cl', clave: 'mala' });
    componente.entrar();
    expect(componente.hayError).toBeTrue();
    expect(TestBed.inject(SesionService).activa).toBeFalse();
  });

  it('con credenciales correctas inicia sesión y navega al inicio', () => {
    const navegar = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    componente.formulario.setValue({ correo: 'paciente@medicare.cl', clave: 'Paciente123!' });
    componente.entrar();
    expect(TestBed.inject(SesionService).esPaciente).toBeTrue();
    expect(navegar).toHaveBeenCalledWith('/');
  });

  it('el médico, al iniciar sesión, va al panel de administración', () => {
    const navegar = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    componente.formulario.setValue({ correo: 'medico@medicare.cl', clave: 'Medico123!' });
    componente.entrar();
    expect(navegar).toHaveBeenCalledWith('/admin');
  });
});