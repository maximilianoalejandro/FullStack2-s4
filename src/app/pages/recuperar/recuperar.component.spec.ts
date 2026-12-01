import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Recuperar } from './recuperar.component';

describe('Recuperar (formulario reactivo)', () => {
  let fixture: ComponentFixture<Recuperar>;
  let componente: Recuperar;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Recuperar],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Recuperar);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('rechaza un correo vacío', () => {
    componente.recuperar();
    expect(componente.enviado).toBeFalse();
    expect(componente.formulario.controls.correo.hasError('required')).toBeTrue();
  });

  it('rechaza un correo con formato incorrecto', () => {
    componente.formulario.controls.correo.setValue('sin-formato');
    componente.recuperar();
    expect(componente.enviado).toBeFalse();
  });

  it('con un correo válido muestra el mensaje de demostración', () => {
    componente.formulario.controls.correo.setValue('ana@ejemplo.cl');
    const html = fixture.nativeElement as HTMLElement;
    (html.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    const mensaje = html.querySelector('.estado-formulario') as HTMLElement;
    expect(mensaje.textContent).toContain('ana@ejemplo.cl');
    expect(mensaje.classList).toContain('exito');
  });
});
