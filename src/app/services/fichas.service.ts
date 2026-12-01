import { Service, inject } from '@angular/core';
import { PACIENTES_INICIALES, USUARIOS_INICIALES } from '../data/datos';
import { Ficha } from '../models/medicare';
import { StorageService } from './storage.service';

/** Colecciones de fichas que administra el médico. */
export type TipoFicha = 'pacientes' | 'usuarios';

/**
 * Mantenedor de pacientes y usuarios del médico (crear, editar, eliminar).
 * Son fichas guardadas en `localStorage`: las cuentas para iniciar sesión
 * están en `SesionService`.
 */
@Service()
export class FichasService {
  /** Acceso a los datos guardados en el navegador. */
  private readonly storage = inject(StorageService);

  /**
   * Lista las fichas de una colección.
   * @param tipo `pacientes` o `usuarios`.
   * @returns Las fichas guardadas, o las de ejemplo si no hay datos.
   */
  listar(tipo: TipoFicha): Ficha[] {
    return this.storage.leer<Ficha[]>(tipo, tipo === 'pacientes' ? PACIENTES_INICIALES : USUARIOS_INICIALES);
  }

  /**
   * Crea una ficha nueva o modifica una existente.
   * @param tipo `pacientes` o `usuarios`.
   * @param datos Datos de la ficha. Sin `id` se crea una nueva.
   * @returns `false` si otra ficha de la misma colección ya usa ese correo.
   */
  guardar(tipo: TipoFicha, datos: Omit<Ficha, 'id'> & { id?: number }): boolean {
    const lista = this.listar(tipo);
    const correo = datos.correo.trim().toLowerCase();
    if (lista.some((f) => f.correo.toLowerCase() === correo && f.id !== datos.id)) return false;
    const ficha: Ficha = { ...datos, id: datos.id ?? Math.max(0, ...lista.map((f) => f.id)) + 1, nombre: datos.nombre.trim(), correo };
    const i = lista.findIndex((f) => f.id === ficha.id);
    if (i >= 0) lista[i] = ficha;
    else lista.push(ficha);
    this.storage.guardar(tipo, lista);
    return true;
  }

  /**
   * Elimina una ficha.
   * @param tipo `pacientes` o `usuarios`.
   * @param id Identificador de la ficha.
   */
  eliminar(tipo: TipoFicha, id: number): void {
    this.storage.guardar(tipo, this.listar(tipo).filter((f) => f.id !== id));
  }
}
