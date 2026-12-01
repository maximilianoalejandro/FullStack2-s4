import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Catalogo } from '../../services/catalogo.service';
import { EspecialidadMedica } from '../../models/medicare';

/** Página de inicio: accesos a las especialidades y un consejo que se muestra u oculta. */
@Component({
  imports: [NgFor, NgIf, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.component.css',
  templateUrl: './inicio.component.html',
})
export class Inicio {
  /** Catálogo de donde salen las especialidades. */
  private catalogo = inject(Catalogo);
  /** Especialidades que se muestran como tarjetas. */
  especialidades: EspecialidadMedica[] = this.catalogo.obtenerEspecialidades();

  // Reemplaza a inicio.js: antes se creaba y borraba un <p> con el DOM,
  // ahora solo cambia este booleano y *ngIf muestra u oculta el consejo.
  /** `true` si el consejo está visible. */
  mostrarConsejo = false;
  /** Texto del consejo de salud. */
  consejo = 'Reserva controles preventivos una vez al año: cuidar la salud a tiempo evita tratamientos mayores.';

  /** Muestra u oculta el consejo. */
  alternarConsejo(): void {
    this.mostrarConsejo = !this.mostrarConsejo;
  }
}
