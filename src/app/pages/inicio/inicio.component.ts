import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Catalogo } from '../../services/catalogo.service';
import { ClimaService } from '../../services/clima.service';
import { Clima } from '../../models/clima';
import { EspecialidadMedica } from '../../models/medicare';

/** Página de inicio: accesos a las especialidades, un consejo que se muestra u oculta y el clima actual. */
@Component({
  imports: [NgFor, NgIf, RouterLink, DatePipe, DecimalPipe],
  selector: 'app-inicio',
  styleUrl: './inicio.component.css',
  templateUrl: './inicio.component.html',
})
export class Inicio implements OnInit {
  /** Catálogo de donde salen las especialidades. */
  private catalogo = inject(Catalogo);
  /** Servicio que consulta la API externa de clima. */
  private climaService = inject(ClimaService);

  /** Especialidades que se muestran como tarjetas. */
  especialidades: EspecialidadMedica[] = this.catalogo.obtenerEspecialidades();

  // Reemplaza a inicio.js: antes se creaba y borraba un <p> con el DOM,
  // ahora solo cambia este booleano y *ngIf muestra u oculta el consejo.
  /** `true` si el consejo está visible. */
  mostrarConsejo = false;
  /** Texto del consejo de salud. */
  consejo = 'Reserva controles preventivos una vez al año: cuidar la salud a tiempo evita tratamientos mayores.';

  /** Clima actual de Santiago (null mientras no llega). Es un signal para que la vista se actualice al recibir la respuesta. */
  clima = signal<Clima | null>(null);
  /** true mientras se espera la respuesta de la API. */
  cargandoClima = signal(false);
  /** Mensaje de error si la consulta falla; vacío si todo está bien. */
  errorClima = signal('');

  /** Al abrir la página se consulta el clima. */
  ngOnInit(): void {
    this.cargarClima();
  }

  /** Pide el clima a la API y actualiza los tres estados de la tarjeta. */
  cargarClima(): void {
    this.cargandoClima.set(true);
    this.errorClima.set('');
    this.climaService.obtenerClima().subscribe({
      next: (c) => {
        this.clima.set(c);
        this.cargandoClima.set(false);
      },
      error: () => {
        this.clima.set(null);
        this.errorClima.set('No pudimos consultar el clima. Revisa tu conexión e intenta de nuevo.');
        this.cargandoClima.set(false);
      },
    });
  }
  /** Muestra u oculta el consejo. */
  alternarConsejo(): void {
    this.mostrarConsejo = !this.mostrarConsejo;
  }
}
