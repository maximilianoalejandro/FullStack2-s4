import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Reservas } from './reservas.component';
import { ReservasService } from '../../services/reservas.service';
import { SesionService } from '../../services/sesion.service';

/** Primer día hábil (lunes a sábado) al menos 7 días después de hoy, en YYYY-MM-DD. */
function fechaFutura(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

function domingoFuturo(): string {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
}

describe('Reservas (formulario reactivo)', () => {
  let fixture: ComponentFixture<Reservas>;
  let componente: Reservas;
  let reservas: ReservasService;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Reservas],
      providers: [provideRouter([])],
    }).compileComponents();
    TestBed.inject(SesionService).entrar('paciente@medicare.cl', 'Paciente123!');
    reservas = TestBed.inject(ReservasService);
    fixture = TestBed.createComponent(Reservas);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('rechaza una fecha pasada', () => {
    componente.formulario.controls.fecha.setValue('2000-01-03');
    expect(componente.formulario.controls.fecha.hasError('fechaPasada')).toBeTrue();
  });

  it('rechaza un domingo', () => {
    componente.formulario.controls.fecha.setValue(domingoFuturo());
    expect(componente.formulario.controls.fecha.hasError('domingo')).toBeTrue();
  });

  it('los profesionales dependen de la especialidad elegida', () => {
    expect(componente.profesionales.length).toBe(0);
    componente.formulario.controls.especialidad.setValue('Dental');
    expect(componente.profesionales.map((p) => p.nombre)).toEqual(['Dra. Ana Soto', 'Dr. Pedro Lagos']);
  });

  it('no ofrece las horas ya reservadas', () => {
    const fecha = fechaFutura();
    reservas.crear({
      correo: 'otro@correo.cl', paciente: 'Otro', especialidad: 'Dental', especialista: 'Dra. Ana Soto',
      fecha, hora: '09:00', valor: 25990, estado: 'Confirmada',
    });
    componente.formulario.patchValue({ especialidad: 'Dental' });
    componente.formulario.patchValue({ especialista: 'Dra. Ana Soto', fecha });
    expect(componente.horasDisponibles).not.toContain('09:00');
    expect(componente.horasDisponibles).toContain('09:30');
  });

  it('un formulario válido crea la reserva y navega a la confirmación', () => {
    const navegar = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
    const fecha = fechaFutura();
    componente.formulario.patchValue({ especialidad: 'Dental' });
    componente.formulario.patchValue({ especialista: 'Dra. Ana Soto', fecha });
    componente.formulario.patchValue({ hora: '10:00' });
    componente.confirmar();
    expect(reservas.visiblesPara('paciente@medicare.cl', false).some((r) => r.fecha === fecha && r.hora === '10:00')).toBeTrue();
    expect(navegar).toHaveBeenCalledWith('/confirmacion');
  });

  it('un formulario incompleto no crea nada', () => {
    const antes = reservas.todas().length;
    componente.confirmar();
    expect(reservas.todas().length).toBe(antes);
    expect(componente.hayError).toBeTrue();
  });

  it('modificar cambia la hora y eliminar la quita', () => {
    const existente = reservas.crear({
      correo: 'paciente@medicare.cl', paciente: 'Paciente de prueba', especialidad: 'Dental',
      especialista: 'Dra. Ana Soto', fecha: fechaFutura(), hora: '10:00', valor: 25990, estado: 'Confirmada',
    })!;
    componente.editar(existente);
    componente.formulario.patchValue({ hora: '11:00' }, { emitEvent: false });
    componente.confirmar();
    expect(reservas.obtener(existente.id)?.hora).toBe('11:00');

    spyOn(window, 'confirm').and.returnValue(true);
    componente.eliminar(existente);
    expect(reservas.obtener(existente.id)).toBeUndefined();
  });
});
