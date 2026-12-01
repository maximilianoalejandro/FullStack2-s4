import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Reserva } from '../../models/medicare';
import { ReservasService } from '../../services/reservas.service';
import { SesionService } from '../../services/sesion.service';
import { moneda } from '../../utils/moneda';

/**
 * Confirmación de la reserva recién hecha, con pago simulado.
 * No hay cobro real: solo muestra los datos de la última reserva del usuario.
 */
@Component({
  imports: [NgIf, RouterLink],
  selector: 'app-confirmacion',
  styleUrl: './confirmacion.component.css',
  templateUrl: './confirmacion.component.html',
})
export class Confirmacion {
  /** Sesión activa, de donde sale el correo del usuario. */
  private readonly sesion = inject(SesionService);
  /** Servicio de reservas. */
  private readonly reservas = inject(ReservasService);

  /** Función que da formato de pesos chilenos. */
  readonly moneda = moneda;
  /** Última reserva del usuario, o `undefined` si no tiene. */
  readonly reserva: Reserva | undefined = this.reservas.ultimaDe(this.sesion.correo);
}
