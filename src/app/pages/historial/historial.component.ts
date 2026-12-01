import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Reserva } from '../../models/medicare';
import { ReservasService } from '../../services/reservas.service';
import { SesionService } from '../../services/sesion.service';
import { hoyISO } from '../../utils/fechas';
import { moneda } from '../../utils/moneda';

/** Opciones del filtro del historial. */
export type FiltroHistorial = 'todas' | 'proximas' | 'pasadas';

/**
 * Historial de reservas.
 *
 * El paciente ve las suyas y el médico ve todas las atenciones del centro.
 * Se puede filtrar por próximas o pasadas con `ngModel`.
 */
@Component({
  imports: [NgIf, NgFor, FormsModule, RouterLink],
  selector: 'app-historial',
  styleUrl: './historial.component.css',
  templateUrl: './historial.component.html',
})
export class Historial {
  /** Sesión activa: define si se ven todas las reservas o solo las propias. */
  readonly sesion = inject(SesionService);
  /** Servicio de reservas. */
  private readonly reservas = inject(ReservasService);

  /** Función que da formato de pesos chilenos. */
  readonly moneda = moneda;
  /** Valor elegido en el filtro. */
  filtro: FiltroHistorial = 'todas';

  /**
   * Reservas del usuario según el filtro, de la más reciente a la más antigua.
   * @returns Lista ya filtrada y ordenada.
   */
  get registros(): Reserva[] {
    const hoy = hoyISO();
    const todas = this.reservas.visiblesPara(this.sesion.correo, this.sesion.esMedico);
    const filtradas = todas.filter((r) =>
      this.filtro === 'proximas' ? r.fecha >= hoy : this.filtro === 'pasadas' ? r.fecha < hoy : true,
    );
    return filtradas.reverse();
  }
}
