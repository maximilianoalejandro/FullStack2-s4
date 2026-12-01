import { Service, inject } from '@angular/core';
import { ESPECIALIDADES, PROFESIONALES, SERVICIOS } from '../data/datos';
import { EspecialidadMedica, Profesional, ServicioMedico } from '../models/medicare';
import { StorageService } from './storage.service';

// Un solo lugar con los datos. Los componentes le piden lo que necesitan.
/** Catálogo del centro: especialidades, servicios y profesionales. Los componentes le piden los datos que necesitan. */
@Service()
export class Catalogo {
  /** Acceso a los datos guardados en el navegador. */
  private readonly storage = inject(StorageService);

  /** Las cuatro especialidades. */
  obtenerEspecialidades(): EspecialidadMedica[] {
    return ESPECIALIDADES;
  }

  /** Busca una especialidad por su `slug`; `undefined` si no existe. */
  obtenerEspecialidad(slug: string): EspecialidadMedica | undefined {
    return ESPECIALIDADES.find((e) => e.slug === slug);
  }

  /** Servicios de una especialidad, según su `slug`. */
  obtenerServiciosDe(slug: string): ServicioMedico[] {
    return SERVICIOS.filter((s) => s.especialidadSlug === slug);
  }

  /** Busca un servicio por su id; `undefined` si no existe. */
  obtenerServicio(id: number): ServicioMedico | undefined {
    return SERVICIOS.find((s) => s.id === id);
  }

  /**
   * Profesionales del centro. Parten de los datos iniciales y el médico los
   * puede cambiar desde el panel de administración.
   * @param nombreEspecialidad Si se indica, solo los de esa especialidad.
   * @returns Lista de profesionales.
   */
  obtenerProfesionales(nombreEspecialidad?: string): Profesional[] {
    const lista = this.storage.leer<Profesional[]>('especialistas', PROFESIONALES);
    return nombreEspecialidad ? lista.filter((p) => p.especialidad === nombreEspecialidad) : lista;
  }

  /**
   * Guarda la lista completa de profesionales.
   * @param lista Profesionales que quedarán guardados.
   */
  guardarProfesionales(lista: Profesional[]): void {
    this.storage.guardar('especialistas', lista);
  }
}
