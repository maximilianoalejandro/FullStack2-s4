import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PerfilPagina } from './perfil.component';
import { SesionService } from '../../services/sesion.service';

describe('PerfilPagina (formulario reactivo)', () => {
  let fixture: ComponentFixture<PerfilPagina>;
  let componente: PerfilPagina;
  let sesion: SesionService;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PerfilPagina],
      providers: [provideRouter([])],
    }).compileComponents();
    sesion = TestBed.inject(SesionService);
    sesion.entrar('paciente@medicare.cl', 'Paciente123!');
    fixture = TestBed.createComponent(PerfilPagina);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('carga el nombre de la sesión en el formulario', () => {
    expect(componente.formulario.controls.nombre.value).toBe('Paciente de prueba');
  });

  it('no acepta un nombre vacío o de solo espacios', () => {
    componente.formulario.controls.nombre.setValue('   ');
    expect(componente.formulario.controls.nombre.hasError('soloEspacios')).toBeTrue();
    componente.guardar();
    expect(componente.guardado).toBeFalse();
  });

  it('rechaza un teléfono con letras', () => {
    componente.formulario.controls.telefono.setValue('abc123');
    expect(componente.formulario.controls.telefono.hasError('telefonoInvalido')).toBeTrue();
  });

  it('guarda el perfil y actualiza el nombre de la sesión', () => {
    componente.formulario.setValue({ nombre: 'Paciente Editado', telefono: '+56 9 1234 5678', direccion: 'Calle 1' });
    componente.guardar();
    expect(componente.guardado).toBeTrue();
    expect(sesion.nombre).toBe('Paciente Editado');
    // al volver a iniciar sesión se conserva el nombre editado
    sesion.salir();
    sesion.entrar('paciente@medicare.cl', 'Paciente123!');
    expect(sesion.nombre).toBe('Paciente Editado');
  });
});
