import { Component, inject } from '@angular/core';
import { NgFor, NgIf, TitleCasePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Rol } from '../../models/medicare';
import { SesionService } from '../../services/sesion.service';

/**
 * Pantalla de inicio de sesión.
 *
 * Un formulario reactivo valida el correo y la clave. Luego `SesionService`
 * revisa las cuentas de prueba y los pacientes registrados en este navegador.
 * Es una demostración: no hay servidor ni seguridad real.
 */
@Component({
  imports: [NgIf, NgFor, TitleCasePipe, ReactiveFormsModule, RouterLink],
  selector: 'app-login',
  styleUrl: './login.component.css',
  templateUrl: './login.component.html',
})
export class Login {
  /** Servicio de sesión: valida las credenciales y guarda la sesión. */
  readonly sesion = inject(SesionService);
  /** Router para navegar tras iniciar sesión. */
  private readonly router = inject(Router);
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);

  /** Formulario de acceso: correo y clave obligatorios. */
  formulario = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email]],
    clave: ['', [Validators.required]],
  });

  /** Mensaje de estado que se muestra bajo el formulario. */
  mensaje = '';
  /** `true` si el último intento terminó mal. Cambia el color del mensaje. */
  hayError = false;

  /**
   * Rellena el formulario con la cuenta de prueba de un rol.
   * No inicia sesión: eso ocurre al enviar.
   * @param rol Rol de la cuenta de prueba que se quiere cargar.
   */
  usarCuenta(rol: Rol): void {
    const cuenta = this.sesion.cuentas.find((c) => c.rol === rol);
    if (!cuenta) return;
    this.formulario.patchValue({ correo: cuenta.correo, clave: cuenta.clave });
    this.hayError = false;
    this.mensaje = 'Cuenta ficticia cargada. Presiona Iniciar sesión.';
  }

  /**
   * Valida el formulario e inicia la sesión. Si sale bien, el médico va al panel y el paciente al inicio.
   */
  entrar(): void {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) {
      this.hayError = true;
      this.mensaje = 'Ingresa un correo válido y tu contraseña.';
      return;
    }
    const { correo, clave } = this.formulario.getRawValue();
    if (!this.sesion.entrar(correo, clave)) {
      this.hayError = true;
      this.mensaje = 'Correo o contraseña incorrectos.';
      return;
    }
    void this.router.navigateByUrl(this.sesion.esMedico ? '/admin' : '/');
  }

  /** `true` si el campo es inválido y ya fue tocado. */
  invalido(campo: 'correo' | 'clave'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }
}
