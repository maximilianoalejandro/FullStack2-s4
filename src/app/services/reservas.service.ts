import { Service, inject } from '@angular/core';
import { BLOQUES_HORARIOS, RESERVAS_INICIALES } from '../data/datos';
import { Reserva } from '../models/medicare';
import { StorageService } from './storage.service';

/**
 * Reservas de horas. Se guardan en `localStorage` (clave `reservas`).
 * Si no hay nada guardado, se parte con una reserva de ejemplo.
 */
@Service()
export class ReservasService {
  /** Acceso a los datos guardados en el navegador. */
  private readonly storage = inject(StorageService);

  /**
   * Todas las reservas guardadas.
   * @returns Lista de reservas, sin ordenar.
   */
  todas(): Reserva[] {
    return this.storage.leer<Reserva[]>('reservas', RESERVAS_INICIALES);
  }

  /**
   * Reservas visibles para un usuario: el médico ve todas y el paciente solo las suyas.
   * @param correo Correo del usuario con sesión.
   * @param esMedico `true` si el usuario es médico.
   * @returns Reservas ordenadas por fecha y hora.
   */
  visiblesPara(correo: string, esMedico: boolean): Reserva[] {
    const lista = esMedico ? this.todas() : this.todas().filter((r) => r.correo === correo);
    return lista.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  }

  /**
   * Busca una reserva por su identificador.
   * @param id Identificador de la reserva.
   * @returns La reserva, o `undefined` si no existe.
   */
  obtener(id: number): Reserva | undefined {
    return this.todas().find((r) => r.id === id);
  }

  /**
   * Última reserva hecha por un usuario (la de id más alto).
   * @param correo Correo del usuario.
   * @returns La reserva más reciente, o `undefined` si no tiene.
   */
  ultimaDe(correo: string): Reserva | undefined {
    return this.todas()
      .filter((r) => r.correo === correo)
      .reduce<Reserva | undefined>((a, b) => (a && a.id > b.id ? a : b), undefined);
  }

  /**
   * Horarios libres de un profesional en una fecha.
   * @param especialista Nombre del profesional.
   * @param fecha Fecha en formato YYYY-MM-DD.
   * @param excluirId Reserva que se está editando: su hora sigue disponible.
   * @returns Los bloques horarios que nadie ha reservado.
   */
  disponibles(especialista: string, fecha: string, excluirId?: number): string[] {
    const ocupadas = this.todas()
      .filter((r) => r.especialista === especialista && r.fecha === fecha && r.id !== excluirId)
      .map((r) => r.hora);
    return BLOQUES_HORARIOS.filter((h) => !ocupadas.includes(h));
  }

  /**
   * Crea una reserva nueva.
   * @param datos Reserva sin identificador.
   * @returns La reserva creada, o `null` si la hora ya estaba ocupada.
   */
  crear(datos: Omit<Reserva, 'id'>): Reserva | null {
    if (!this.disponibles(datos.especialista, datos.fecha).includes(datos.hora)) return null;
    const lista = this.todas();
    const nueva: Reserva = { ...datos, id: Math.max(0, ...lista.map((r) => r.id)) + 1 };
    lista.push(nueva);
    this.storage.guardar('reservas', lista);
    return nueva;
  }

  /**
   * Cambia especialidad, profesional, fecha, hora y valor de una reserva.
   * @param id Reserva a modificar.
   * @param cambios Nuevos datos.
   * @returns `false` si la reserva no existe o la nueva hora está ocupada.
   */
  actualizar(
    id: number,
    cambios: Pick<Reserva, 'especialidad' | 'especialista' | 'fecha' | 'hora' | 'valor'>,
  ): boolean {
    if (!this.disponibles(cambios.especialista, cambios.fecha, id).includes(cambios.hora)) return false;
    const lista = this.todas();
    const i = lista.findIndex((r) => r.id === id);
    if (i < 0) return false;
    lista[i] = { ...lista[i], ...cambios };
    this.storage.guardar('reservas', lista);
    return true;
  }

  /**
   * Elimina una reserva.
   * @param id Reserva a eliminar.
   */
  eliminar(id: number): void {
    this.storage.guardar('reservas', this.todas().filter((r) => r.id !== id));
  }
}
