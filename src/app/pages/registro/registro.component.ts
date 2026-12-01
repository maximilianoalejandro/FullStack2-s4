import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SesionService } from '../../services/sesion.service';
import {
  clavesCoinciden,
  edadMinima13,
  requiereMayuscula,
  requiereNumero,
} from '../../utils/validadores';

// Formulario de registro reactivo (FormGroup + formControlName).
// Todos los campos son obligatorios salvo la dirección.
/** Registro de pacientes con formulario reactivo y validaciones. */
@Component({
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  selector: 'app-registro',
  styleUrl: './registro.component.css',
  templateUrl: './registro.component.html',
})
export class Registro {
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);
  /** Servicio de sesión: guarda la cuenta nueva. */
  private readonly sesion = inject(SesionService);

  /** Formulario de registro. Todo es obligatorio salvo la dirección. */
  formulario = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required]],
      usuario: ['', [Validators.required]],
      correo: ['', [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)]],
      clave: [
        '',
        [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(18),
          requiereMayuscula,
          requiereNumero,
        ],
      ],
      repeticion: ['', [Validators.required]],
      nacimiento: ['', [Validators.required, edadMinima13]],
      direccion: [''], // opcional
    },
    { validators: clavesCoinciden },
  );

  /** `true` si el registro terminó bien. */
  enviado = false;
  /** Mensaje de estado que se muestra bajo el formulario. */
  mensaje = '';

  /** Valida el formulario y guarda la cuenta del paciente. */
  registrar(): void {
    if (this.formulario.invalid) {
      // Marca todos los campos para que aparezcan sus errores
      this.formulario.markAllAsTouched();
      this.enviado = false;
      this.mensaje = 'Revisa los campos marcados antes de enviar.';
      return;
    }
    const { nombre, correo, clave } = this.formulario.getRawValue();
    if (!this.sesion.registrar(nombre, correo, clave)) {
      this.enviado = false;
      this.mensaje = 'Ese correo ya está registrado.';
      return;
    }
    this.enviado = true;
    this.mensaje = 'Registro enviado correctamente. Ya puedes iniciar sesión con tu correo.';
  }

  /** Vacía el formulario y el mensaje. */
  limpiar(): void {
    this.formulario.reset();
    this.enviado = false;
    this.mensaje = '';
  }

  /** true si el campo es inválido y el usuario ya lo tocó o se intentó enviar */
  invalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /** true si el campo tiene ese error de validación */
  tieneError(campo: string, error: string): boolean {
    return !!this.formulario.get(campo)?.hasError(error);
  }
}
