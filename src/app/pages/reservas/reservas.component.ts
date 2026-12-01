import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Profesional, Reserva } from '../../models/medicare';
import { Catalogo } from '../../services/catalogo.service';
import { ReservasService } from '../../services/reservas.service';
import { SesionService } from '../../services/sesion.service';
import { diaHabil, fechaNoPasada } from '../../utils/validadores';
import { hoyISO } from '../../utils/fechas';
import { moneda } from '../../utils/moneda';

/**
 * Reserva de horas.
 *
 * Los cuatro campos van en cadena: especialidad, profesional, fecha y hora.
 * Las horas ya reservadas para ese profesional ese día no aparecen.
 * El paciente ve y maneja sus reservas; el médico ve todas.
 * Al crear una reserva se pasa a la pantalla de pago simulado.
 */
@Component({
  imports: [NgIf, NgFor, ReactiveFormsModule, RouterLink],
  selector: 'app-reservas',
  styleUrl: './reservas.component.css',
  templateUrl: './reservas.component.html',
})
export class Reservas {
  /** Sesión activa: define si se ven todas las reservas o solo las propias. */
  readonly sesion = inject(SesionService);
  /** Catálogo de especialidades y profesionales. */
  private readonly catalogo = inject(Catalogo);
  /** Servicio que guarda y consulta las reservas. */
  private readonly reservasService = inject(ReservasService);
  /** Router para pasar a la confirmación. */
  private readonly router = inject(Router);
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);

  /** Función que da formato de pesos chilenos. */
  readonly moneda = moneda;
  /** Fecha de hoy (YYYY-MM-DD): es el mínimo del selector de fecha. */
  readonly hoy = hoyISO();
  /** Especialidades disponibles para elegir. */
  readonly especialidades = this.catalogo.obtenerEspecialidades();

  /** Formulario de reserva: especialidad, profesional, fecha y hora. */
  formulario = this.fb.nonNullable.group({
    especialidad: ['', [Validators.required]],
    especialista: ['', [Validators.required]],
    fecha: ['', [Validators.required, fechaNoPasada, diaHabil]],
    hora: ['', [Validators.required]],
  });

  /** Reservas que se muestran en la lista. */
  lista: Reserva[] = [];
  /** Identificador de la reserva que se está modificando, o `null` si se crea una nueva. */
  editandoId: number | null = null;
  /** Mensaje de estado que se muestra bajo el formulario. */
  mensaje = '';
  /** `true` si el mensaje es un error; cambia su color. */
  hayError = false;

  /** Enlaza los campos en cadena: al cambiar uno se limpian los que dependen de él. */
  constructor() {
    const c = this.formulario.controls;
    // Al cambiar un campo se limpian los que dependen de él.
    c.especialidad.valueChanges.subscribe(() => {
      c.especialista.reset('', { emitEvent: false });
      c.hora.reset('', { emitEvent: false });
    });
    c.especialista.valueChanges.subscribe(() => c.hora.reset('', { emitEvent: false }));
    c.fecha.valueChanges.subscribe(() => c.hora.reset('', { emitEvent: false }));
    this.refrescar();
  }

  /** Profesionales de la especialidad elegida. */
  get profesionales(): Profesional[] {
    const { especialidad } = this.formulario.getRawValue();
    return especialidad ? this.catalogo.obtenerProfesionales(especialidad) : [];
  }

  /** Valor de la consulta del profesional elegido; 0 si aún no se elige. */
  get valor(): number {
    const { especialista } = this.formulario.getRawValue();
    return this.profesionales.find((p) => p.nombre === especialista)?.valor ?? 0;
  }

  /** Horarios libres para el profesional y la fecha elegidos. */
  get horasDisponibles(): string[] {
    const { especialista, fecha } = this.formulario.getRawValue();
    const fechaOk = this.formulario.controls.fecha.valid;
    if (!especialista || !fecha || !fechaOk) return [];
    return this.reservasService.disponibles(especialista, fecha, this.editandoId ?? undefined);
  }

  /** Vuelve a leer la lista de reservas visibles para el usuario. */
  refrescar(): void {
    this.lista = this.reservasService.visiblesPara(this.sesion.correo, this.sesion.esMedico);
  }

  /**
   * Crea la reserva o guarda los cambios de la que se está modificando.
   */
  confirmar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.error('Revisa los campos marcados.');
      return;
    }
    const { especialidad, especialista, fecha, hora } = this.formulario.getRawValue();
    const valor = this.valor;
    if (this.editandoId !== null) {
      if (!this.reservasService.actualizar(this.editandoId, { especialidad, especialista, fecha, hora, valor })) {
        this.error('Esa hora acaba de ocuparse. Elige otra.');
        return;
      }
      this.salirDeEdicion();
      this.refrescar();
      this.ok('Reserva actualizada correctamente.');
      return;
    }
    const creada = this.reservasService.crear({
      correo: this.sesion.correo,
      paciente: this.sesion.nombre,
      especialidad,
      especialista,
      fecha,
      hora,
      valor,
      estado: 'Confirmada',
    });
    if (!creada) {
      this.error('Esa hora acaba de ocuparse. Elige otra.');
      return;
    }
    void this.router.navigateByUrl('/confirmacion');
  }

  /**
   * Carga una reserva en el formulario para modificarla.
   * @param reserva Reserva elegida de la lista.
   */
  editar(reserva: Reserva): void {
    this.editandoId = reserva.id;
    // emitEvent: false evita que las cadenas de dependencia borren la hora.
    this.formulario.setValue(
      {
        especialidad: reserva.especialidad,
        especialista: reserva.especialista,
        fecha: reserva.fecha,
        hora: reserva.hora,
      },
      { emitEvent: false },
    );
    this.hayError = false;
    this.mensaje = `Editando la reserva #${reserva.id}.`;
  }

  /**
   * Elimina una reserva después de pedir confirmación.
   * @param reserva Reserva elegida de la lista.
   */
  eliminar(reserva: Reserva): void {
    if (!window.confirm('¿Eliminar esta reserva?')) return;
    this.reservasService.eliminar(reserva.id);
    if (this.editandoId === reserva.id) this.salirDeEdicion();
    this.refrescar();
    this.ok('Reserva eliminada.');
  }

  /** Cancela la edición y deja el formulario vacío. */
  cancelarEdicion(): void {
    this.salirDeEdicion();
    this.hayError = false;
    this.mensaje = 'Edición cancelada.';
  }

  /** `true` si el campo es inválido y ya fue tocado. */
  invalido(campo: 'especialidad' | 'especialista' | 'fecha' | 'hora'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  /** `true` si el campo tiene ese error de validación. */
  tieneError(campo: 'especialidad' | 'especialista' | 'fecha' | 'hora', error: string): boolean {
    return this.formulario.controls[campo].hasError(error);
  }

  /** Termina la edición y deja el formulario vacío. */
  private salirDeEdicion(): void {
    this.editandoId = null;
    this.formulario.reset();
  }

  /** Muestra un mensaje de éxito. */
  private ok(texto: string): void {
    this.hayError = false;
    this.mensaje = texto;
  }

  /** Muestra un mensaje de error. */
  private error(texto: string): void {
    this.hayError = true;
    this.mensaje = texto;
  }
}
