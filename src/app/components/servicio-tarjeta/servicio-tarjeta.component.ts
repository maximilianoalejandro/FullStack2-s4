import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ServicioMedico } from '../../models/medicare';
import { moneda } from '../../utils/moneda';

// Tarjeta reutilizable: recibe un servicio desde el componente padre con @Input
/** Tarjeta reutilizable que muestra un servicio. Recibe los datos del componente padre. */
@Component({
  imports: [NgIf, RouterLink],
  selector: 'app-servicio-tarjeta',
  styleUrl: './servicio-tarjeta.component.css',
  templateUrl: './servicio-tarjeta.component.html',
})
export class ServicioTarjeta {
  /** Servicio que se muestra en la tarjeta (dato recibido del padre). */
  @Input({ required: true }) servicio!: ServicioMedico;

  /** Precio del servicio con formato de pesos chilenos. */
  precioTexto(): string {
    return moneda(this.servicio.precio);
  }
}
