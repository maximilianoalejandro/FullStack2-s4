import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

/**
 * Pantalla para recuperar la contraseña.
 *
 * Solo valida el correo y muestra un mensaje. No envía correos ni cambia datos.
 * Por privacidad, el mensaje es el mismo exista o no el correo.
 */
@Component({
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  selector: 'app-recuperar',
  styleUrl: './recuperar.component.css',
  templateUrl: './recuperar.component.html',
})
export class Recuperar {
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);

  /** Formulario con el correo a recuperar. */
  formulario = this.fb.nonNullable.group({
    correo: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]],
  });

  /** `true` si el correo fue válido y se mostró el mensaje de demostración. */
  enviado = false;
  /** Mensaje de estado que se muestra bajo el formulario. */
  mensaje = '';

  /**
   * Valida el correo y muestra el mensaje de demostración.
   */
  recuperar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.enviado = false;
      this.mensaje = 'Revisa el correo antes de continuar.';
      return;
    }
    const { correo } = this.formulario.getRawValue();
    this.enviado = true;
    this.mensaje = `Si el correo estuviera registrado, enviaríamos instrucciones a ${correo.trim()}. (Mensaje de demostración, no se envió nada.)`;
    this.formulario.reset();
  }

  /** `true` si el correo es inválido y ya fue tocado. */
  invalido(): boolean {
    const control = this.formulario.controls.correo;
    return control.invalid && (control.touched || control.dirty);
  }
}
