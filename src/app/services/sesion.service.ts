import { Service, inject } from '@angular/core';
import { CuentaDemo, Perfil, Rol, SesionActiva } from '../models/medicare';
import { FichasService } from './fichas.service';
import { StorageService } from './storage.service';

/**
 * Sesión de demostración de MediCare.
 *
 * Los usuarios quedan en `localStorage` (clave `cuentas`) y la sesión activa en
 * `sessionStorage`, que solo guarda rol, correo y nombre. La clave nunca se guarda
 * en la sesión.
 *
 * No es autenticación segura: todo corre en el navegador y se puede editar a mano.
 */
@Service()
export class SesionService {
  /** Acceso a las cuentas registradas. */
  private readonly storage = inject(StorageService);
  /** Servicio de fichas: se crean al registrar un paciente. */
  private readonly fichas = inject(FichasService);
  /** Prefijo de las claves de `sessionStorage`. */
  private readonly prefijo = 'mc_';

  /** Cuentas de prueba públicas, una por rol. */
  readonly cuentas: readonly CuentaDemo[] = [
    { correo: 'medico@medicare.cl', clave: 'Medico123!', rol: 'medico', nombre: 'Médico demo' },
    { correo: 'paciente@medicare.cl', clave: 'Paciente123!', rol: 'paciente', nombre: 'Paciente de prueba' },
  ];

  /** Rol de la sesión activa, o cadena vacía si no hay sesión. */
  get rol(): Rol | '' {
    return (sessionStorage.getItem(this.prefijo + 'rol') as Rol | null) ?? '';
  }

  /** Correo de la sesión activa, o cadena vacía. */
  get correo(): string {
    return sessionStorage.getItem(this.prefijo + 'correo') ?? '';
  }

  /** Nombre visible de la sesión activa, o cadena vacía. */
  get nombre(): string {
    return sessionStorage.getItem(this.prefijo + 'nombre') ?? '';
  }

  /** `true` si hay una sesión iniciada. */
  get activa(): boolean {
    return this.rol !== '';
  }

  /** `true` si la sesión es de un médico (administrador). */
  get esMedico(): boolean {
    return this.rol === 'medico';
  }

  /** `true` si la sesión es de un paciente. */
  get esPaciente(): boolean {
    return this.rol === 'paciente';
  }

  /**
   * Comprueba correo y clave contra las cuentas de prueba y los pacientes registrados.
   * Si coinciden, inicia la sesión.
   * @param correo Correo ingresado. Se compara sin mayúsculas ni espacios.
   * @param clave Clave ingresada.
   * @returns `true` si las credenciales son correctas.
   */
  entrar(correo: string, clave: string): boolean {
    const buscado = correo.trim().toLowerCase();
    const registradas = this.storage.leer<CuentaDemo[]>('cuentas', []);
    const cuenta = [...this.cuentas, ...registradas].find(
      (c) => c.correo === buscado && c.clave === clave,
    );
    if (!cuenta) return false;
    // Si el usuario editó su perfil, se muestra ese nombre.
    const perfil = this.storage.leer<Perfil[]>('perfiles', []).find((p) => p.correo === cuenta.correo);
    this.iniciar({ rol: cuenta.rol, correo: cuenta.correo, nombre: perfil?.nombre ?? cuenta.nombre });
    return true;
  }

  /**
   * Guarda un paciente nuevo para que pueda iniciar sesión después.
   * También crea su ficha en los mantenedores del médico (pacientes y usuarios).
   * @param nombre Nombre completo.
   * @param correo Correo, que actúa como identificador único.
   * @param clave Clave elegida. Se guarda tal cual, solo por ser una demostración.
   * @returns `false` si el correo ya está en uso.
   */
  registrar(nombre: string, correo: string, clave: string): boolean {
    const id = correo.trim().toLowerCase();
    const registradas = this.storage.leer<CuentaDemo[]>('cuentas', []);
    const existe = [...this.cuentas, ...registradas].some((c) => c.correo === id);
    if (existe) return false;
    registradas.push({ correo: id, clave, rol: 'paciente', nombre: nombre.trim() });
    this.storage.guardar('cuentas', registradas);
    // El médico lo ve en su panel: se crean las fichas de paciente y de usuario.
    this.fichas.guardar('pacientes', { nombre, correo: id });
    this.fichas.guardar('usuarios', { nombre, correo: id, rol: 'paciente' });
    return true;
  }

  /**
   * Guarda en `sessionStorage` los datos de la sesión.
   * @param sesion Rol, correo y nombre de la cuenta validada.
   */
  iniciar(sesion: SesionActiva): void {
    sessionStorage.setItem(this.prefijo + 'rol', sesion.rol);
    sessionStorage.setItem(this.prefijo + 'correo', sesion.correo);
    sessionStorage.setItem(this.prefijo + 'nombre', sesion.nombre);
  }

  /**
   * Cambia el nombre que muestra la sesión activa.
   * @param nombre Nombre ya validado desde el perfil.
   */
  cambiarNombre(nombre: string): void {
    sessionStorage.setItem(this.prefijo + 'nombre', nombre);
  }

  /** Cierra la sesión. No toca los demás datos guardados. */
  salir(): void {
    ['rol', 'correo', 'nombre'].forEach((k) => sessionStorage.removeItem(this.prefijo + k));
  }
}
