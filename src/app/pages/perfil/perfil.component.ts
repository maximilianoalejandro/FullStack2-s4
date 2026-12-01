import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Perfil } from '../../models/medicare';
import { SesionService } from '../../services/sesion.service';
import { StorageService } from '../../services/storage.service';
import { sinSoloEspacios, telefonoValido } from '../../utils/validadores';

/**
 * Pantalla de modificación del perfil.
 *
 * Solo se entra con sesión (lo protege `rolGuard` en las rutas). Los datos se
 * guardan en `localStorage` bajo la clave `perfiles`, uno por correo.
 * No cambia la contraseña.
 */
@Component({
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  selector: 'app-perfil',
  styleUrl: './perfil.component.css',
  templateUrl: './perfil.component.html',
})
export class PerfilPagina {
  /** Sesión activa: aporta el correo, el rol y el nombre. */
  readonly sesion = inject(SesionService);
  /** Acceso a los perfiles guardados. */
  private readonly storage = inject(StorageService);
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);

  /** Formulario del perfil: nombre, teléfono y dirección. */
  formulario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, sinSoloEspacios, Validators.maxLength(60)]],
    telefono: ['', [telefonoValido]],
    direccion: ['', [Validators.maxLength(120)]],
  });

  /** `true` si el último guardado terminó bien. */
  guardado = false;
  /** Mensaje de estado que se muestra bajo el formulario. */
  mensaje = '';

  /** Carga en el formulario el perfil guardado, o los datos de la sesión. */
  constructor() {
    const perfil = this.storage
      .leer<Perfil[]>('perfiles', [])
      .find((p) => p.correo === this.sesion.correo);
    this.formulario.setValue({
      nombre: perfil?.nombre ?? this.sesion.nombre,
      telefono: perfil?.telefono ?? '',
      direccion: perfil?.direccion ?? '',
    });
  }

  /**
   * Valida y guarda el perfil del usuario con sesión. Actualiza el nombre del menú.
   */
  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.guardado = false;
      this.mensaje = 'Revisa los campos marcados antes de guardar.';
      return;
    }
    const { nombre, telefono, direccion } = this.formulario.getRawValue();
    const nuevo: Perfil = {
      correo: this.sesion.correo,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
    };
    const perfiles = this.storage
      .leer<Perfil[]>('perfiles', [])
      .filter((p) => p.correo !== nuevo.correo);
    perfiles.push(nuevo);
    this.storage.guardar('perfiles', perfiles);
    this.sesion.cambiarNombre(nuevo.nombre);
    this.guardado = true;
    this.mensaje = 'Perfil actualizado en este navegador.';
  }

  /** `true` si el campo es inválido y ya fue tocado. */
  invalido(campo: 'nombre' | 'telefono' | 'direccion'): boolean {
    const control = this.formulario.controls[campo];
    return control.invalid && (control.touched || control.dirty);
  }

  /** `true` si el campo tiene ese error de validación. */
  tieneError(campo: 'nombre' | 'telefono' | 'direccion', error: string): boolean {
    return this.formulario.controls[campo].hasError(error);
  }
}
