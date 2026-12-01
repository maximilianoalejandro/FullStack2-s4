import { Routes } from '@angular/router';
import { Inicio } from './pages/inicio/inicio.component';
import { Especialidad } from './pages/especialidad/especialidad.component';
import { DetalleServicio } from './pages/detalle-servicio/detalle-servicio.component';
import { Registro } from './pages/registro/registro.component';
import { Login } from './pages/login/login.component';
import { Recuperar } from './pages/recuperar/recuperar.component';
import { PerfilPagina } from './pages/perfil/perfil.component';
import { Reservas } from './pages/reservas/reservas.component';
import { Confirmacion } from './pages/confirmacion/confirmacion.component';
import { Historial } from './pages/historial/historial.component';
import { Admin } from './pages/admin/admin.component';
import { rolGuard } from './guards/rol.guard';

/** Rutas de MediCare. Las páginas internas se protegen con `rolGuard` según el rol. */
export const routes: Routes = [
  { path: '', component: Inicio },
  // Una sola vista para las 4 especialidades (antes 4 HTML casi iguales)
  { path: 'especialidad/:slug', component: Especialidad },
  // Una sola vista para cualquier servicio
  { path: 'servicio/:id', component: DetalleServicio },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'recuperar', component: Recuperar },
  // Solo con sesión (paciente o médico)
  { path: 'reservas', component: Reservas, canActivate: [rolGuard(['paciente', 'medico'])] },
  { path: 'confirmacion', component: Confirmacion, canActivate: [rolGuard(['paciente', 'medico'])] },
  { path: 'historial', component: Historial, canActivate: [rolGuard(['paciente', 'medico'])] },
  // Solo el médico (administrador)
  { path: 'admin', component: Admin, canActivate: [rolGuard(['medico'])] },
  { path: 'perfil', component: PerfilPagina, canActivate: [rolGuard(['paciente', 'medico'])] },
  { path: '**', redirectTo: '' },
];
