import { Service } from '@angular/core';

/**
 * Acceso a los datos guardados en el navegador (`localStorage`).
 *
 * Reemplaza al objeto `MC.leer` / `MC.guardar` de la versión HTML + JS.
 * Todas las claves usan el prefijo `mc_`. No hay servidor ni base de datos.
 */
@Service()
export class StorageService {
  /** Prefijo de todas las claves de MediCare en `localStorage`. */
  private readonly prefijo = 'mc_';

  /**
   * Lee un JSON guardado. Si falta o está dañado, devuelve una copia del valor inicial.
   * @param clave Nombre lógico de la colección, sin el prefijo.
   * @param inicial Valor que se usa cuando no hay datos válidos.
   * @returns El dato guardado o una copia de `inicial`.
   */
  leer<T>(clave: string, inicial: T): T {
    try {
      const texto = localStorage.getItem(this.prefijo + clave);
      if (texto === null) return structuredClone(inicial);
      const valor: unknown = JSON.parse(texto);
      // Si se esperaba una lista y hay otra cosa, se descarta.
      if (Array.isArray(inicial) && !Array.isArray(valor)) return structuredClone(inicial);
      return valor as T;
    } catch {
      return structuredClone(inicial);
    }
  }

  /**
   * Guarda un valor serializado como JSON.
   * @param clave Nombre lógico de la colección, sin el prefijo.
   * @param valor Dato serializable.
   */
  guardar<T>(clave: string, valor: T): void {
    localStorage.setItem(this.prefijo + clave, JSON.stringify(valor));
  }

  /**
   * Elimina una clave propia de MediCare.
   * @param clave Nombre lógico, sin el prefijo.
   */
  borrar(clave: string): void {
    localStorage.removeItem(this.prefijo + clave);
  }

  /**
   * Borra los datos de demostración que se pueden modificar (profesionales,
   * fichas, reservas y perfiles). Conserva las cuentas registradas y no usa
   * `localStorage.clear()` para no tocar datos ajenos al sitio.
   */
  restablecer(): void {
    ['especialistas', 'pacientes', 'usuarios', 'reservas', 'perfiles'].forEach((k) => this.borrar(k));
  }
}
