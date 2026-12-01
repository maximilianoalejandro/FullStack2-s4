import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Catalogo } from '../../services/catalogo.service';
import { EspecialidadMedica, Profesional, ServicioMedico } from '../../models/medicare';
import { moneda } from '../../utils/moneda';

// Una sola página de detalle para los 12 servicios: lee el :id de la URL.
/** Detalle de un servicio. El `:id` de la URL decide cuál se muestra. */
@Component({
  imports: [NgFor, NgIf, RouterLink],
  selector: 'app-detalle-servicio',
  styleUrl: './detalle-servicio.component.css',
  templateUrl: './detalle-servicio.component.html',
})
export class DetalleServicio {
  /** Ruta activa, de donde se lee el `id`. */
  private ruta = inject(ActivatedRoute);
  /** Catálogo de servicios, especialidades y profesionales. */
  private catalogo = inject(Catalogo);

  /** Servicio que se está viendo; `undefined` si el id no existe. */
  servicio: ServicioMedico | undefined;
  /** Especialidad a la que pertenece el servicio. */
  especialidad: EspecialidadMedica | undefined;
  /** Profesionales de esa especialidad. */
  profesionales: Profesional[] = [];

  /** Carga el servicio cada vez que cambia el `id` de la URL. */
  constructor() {
    this.ruta.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      this.servicio = this.catalogo.obtenerServicio(id);
      if (this.servicio) {
        this.especialidad = this.catalogo.obtenerEspecialidad(this.servicio.especialidadSlug);
        this.profesionales = this.catalogo.obtenerProfesionales(this.especialidad?.nombre);
      } else {
        this.especialidad = undefined;
        this.profesionales = [];
      }
    });
  }

  /** Da formato de pesos chilenos a un valor. */
  precio(valor: number): string {
    return moneda(valor);
  }
}
