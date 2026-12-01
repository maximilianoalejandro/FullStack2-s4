import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Admin } from './admin.component';
import { Catalogo } from '../../services/catalogo.service';

describe('Admin (panel del médico)', () => {
  let fixture: ComponentFixture<Admin>;
  let componente: Admin;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Admin],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(Admin);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('no guarda un profesional sin datos', () => {
    const antes = componente.profesionales.length;
    componente.guardarProfesional();
    expect(componente.profesionales.length).toBe(antes);
    expect(componente.errProfesional).toBeTrue();
  });

  it('rechaza un valor de consulta negativo', () => {
    componente.formProfesional.controls.valor.setValue(-100);
    expect(componente.formProfesional.controls.valor.hasError('min')).toBeTrue();
  });

  it('un profesional nuevo aparece en el catálogo de reservas', () => {
    componente.formProfesional.setValue({ nombre: 'Dr. Nuevo', especialidad: 'Dental', valor: 30000 });
    componente.guardarProfesional();
    const dental = TestBed.inject(Catalogo).obtenerProfesionales('Dental').map((p) => p.nombre);
    expect(dental).toContain('Dr. Nuevo');
    expect(componente.profesionales.length).toBe(9);
  });

  it('editar un profesional cambia su valor sin duplicarlo', () => {
    componente.editarProfesional(componente.profesionales[0]);
    componente.formProfesional.patchValue({ valor: 20000 });
    componente.guardarProfesional();
    expect(componente.profesionales.length).toBe(8);
    expect(componente.profesionales[0].valor).toBe(20000);
  });

  it('rechaza un paciente con correo inválido o repetido', () => {
    componente.formPaciente.setValue({ nombre: 'Ana', correo: 'sin-formato' });
    componente.guardarPaciente();
    expect(componente.errPaciente).toBeTrue();

    componente.formPaciente.setValue({ nombre: 'Otra Josefa', correo: 'josefa@ejemplo.cl' });
    componente.guardarPaciente();
    expect(componente.msgPaciente).toBe('Ya existe una ficha con ese correo.');
  });

  it('agrega un usuario con rol', () => {
    componente.formUsuario.setValue({ nombre: 'Dra. Luna', correo: 'luna@medicare.cl', rol: 'medico' });
    componente.guardarUsuario();
    expect(componente.usuarios.some((u) => u.correo === 'luna@medicare.cl' && u.rol === 'medico')).toBeTrue();
  });
});
