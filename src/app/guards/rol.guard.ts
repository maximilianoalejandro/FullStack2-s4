import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/medicare';
import { SesionService } from '../services/sesion.service';

/**
 * Crea un guard que solo deja pasar a los roles indicados.
 * Si no hay sesión o el rol no corresponde, redirige a `/login`.
 *
 * Equivale a `MC.exigir([...])` de la versión HTML + JS. No es seguridad real,
 * solo ordena la navegación de la demostración.
 *
 * @param permitidos Roles que pueden entrar a la ruta.
 * @returns Un `CanActivateFn` para usar en `canActivate`.
 * @example
 * { path: 'admin', component: Admin, canActivate: [rolGuard(['medico'])] }
 */
export function rolGuard(permitidos: Rol[]): CanActivateFn {
  return () => {
    const sesion = inject(SesionService);
    const router = inject(Router);
    return sesion.rol !== '' && permitidos.includes(sesion.rol) ? true : router.createUrlTree(['/login']);
  };
}
