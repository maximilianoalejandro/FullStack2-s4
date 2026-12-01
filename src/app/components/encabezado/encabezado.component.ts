import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Catalogo } from '../../services/catalogo.service';
import { EspecialidadMedica } from '../../models/medicare';
import { SesionService } from '../../services/sesion.service';

/** Encabezado con el menú de navegación. Cambia según haya sesión y según el rol. */
@Component({
  imports: [NgFor, NgIf, RouterLink, RouterLinkActive],
  selector: 'app-encabezado',
  styleUrl: './encabezado.component.css',
  templateUrl: './encabezado.component.html',
})
export class Encabezado {
  /** Catálogo de donde salen las especialidades del menú. */
  private catalogo = inject(Catalogo);
  /** Router para volver al inicio al cerrar sesión. */
  private router = inject(Router);
  /** Sesión activa: define qué enlaces se muestran. */
  readonly sesion = inject(SesionService);
  /** Especialidades que se muestran como enlaces del menú. */
  especialidades: EspecialidadMedica[] = this.catalogo.obtenerEspecialidades();

  /** Cierra la sesión y vuelve al inicio. */
  salir(): void {
    this.sesion.salir();
    void this.router.navigateByUrl('/');
  }
}
