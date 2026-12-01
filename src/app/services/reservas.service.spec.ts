import { TestBed } from '@angular/core/testing';
import { Reserva } from '../models/medicare';
import { ReservasService } from './reservas.service';

describe('ReservasService', () => {
  let servicio: ReservasService;

  const base: Omit<Reserva, 'id'> = {
    correo: 'ana@correo.cl',
    paciente: 'Ana',
    especialidad: 'Dental',
    especialista: 'Dra. Ana Soto',
    fecha: '2030-03-05',
    hora: '10:00',
    valor: 25990,
    estado: 'Confirmada',
  };

  beforeEach(() => {
    localStorage.clear();
    servicio = TestBed.inject(ReservasService);
  });

  afterEach(() => localStorage.clear());

  it('una hora reservada deja de aparecer como disponible', () => {
    expect(servicio.disponibles(base.especialista, base.fecha)).toContain('10:00');
    servicio.crear(base);
    expect(servicio.disponibles(base.especialista, base.fecha)).not.toContain('10:00');
  });

  it('la misma hora sigue libre para otro profesional', () => {
    servicio.crear(base);
    expect(servicio.disponibles('Dr. Pedro Lagos', base.fecha)).toContain('10:00');
  });

  it('no permite reservar una hora ocupada', () => {
    servicio.crear(base);
    expect(servicio.crear(base)).toBeNull();
  });

  it('al modificar, la hora de la propia reserva sigue disponible', () => {
    const creada = servicio.crear(base)!;
    expect(servicio.disponibles(base.especialista, base.fecha, creada.id)).toContain('10:00');
    expect(servicio.actualizar(creada.id, { ...base, hora: '11:00' })).toBeTrue();
    expect(servicio.obtener(creada.id)?.hora).toBe('11:00');
  });

  it('el paciente ve solo sus reservas y el médico ve todas', () => {
    servicio.crear(base);
    servicio.crear({ ...base, correo: 'otro@correo.cl', hora: '11:00' });
    expect(servicio.visiblesPara('ana@correo.cl', false).length).toBe(1);
    expect(servicio.visiblesPara('medico@medicare.cl', true).length).toBe(3); // 1 de ejemplo + 2
  });

  it('eliminar quita la reserva', () => {
    const creada = servicio.crear(base)!;
    servicio.eliminar(creada.id);
    expect(servicio.obtener(creada.id)).toBeUndefined();
  });
});
