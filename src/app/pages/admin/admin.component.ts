import { Component, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Ficha, Profesional, Rol } from '../../models/medicare';
import { Catalogo } from '../../services/catalogo.service';
import { FichasService, TipoFicha } from '../../services/fichas.service';
import { SesionService } from '../../services/sesion.service';
import { StorageService } from '../../services/storage.service';
import { moneda } from '../../utils/moneda';
import { sinSoloEspacios } from '../../utils/validadores';

/** Formato mínimo de un correo: algo@dominio.ext. */
const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Panel del médico (administrador).
 *
 * Tiene tres mantenedores: profesionales, pacientes y usuarios. Solo entra el
 * rol `medico` (lo protege `rolGuard` en las rutas). Los cambios de profesionales
 * se ven al reservar.
 */
@Component({
  imports: [NgIf, NgFor, ReactiveFormsModule, RouterLink],
  selector: 'app-admin',
  styleUrl: './admin.component.css',
  templateUrl: './admin.component.html',
})
export class Admin {
  /** Sesión activa (siempre un médico en esta pantalla). */
  readonly sesion = inject(SesionService);
  /** Catálogo donde se guardan los profesionales. */
  private readonly catalogo = inject(Catalogo);
  /** Servicio de fichas de pacientes y usuarios. */
  private readonly fichas = inject(FichasService);
  /** Acceso a los datos guardados en el navegador. */
  private readonly storage = inject(StorageService);
  /** Router para volver al inicio tras restablecer. */
  private readonly router = inject(Router);
  /** Constructor de formularios reactivos. */
  private readonly fb = inject(FormBuilder);

  /** Función que da formato de pesos chilenos. */
  readonly moneda = moneda;
  /** Especialidades disponibles para elegir en el formulario. */
  readonly especialidades = this.catalogo.obtenerEspecialidades();
  /** Roles que puede tener un usuario. */
  readonly roles: Rol[] = ['paciente', 'medico'];

  // ---- Profesionales ----
  /** Formulario de profesionales: nombre, especialidad y valor. */
  formProfesional = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, sinSoloEspacios, Validators.maxLength(60)]],
    especialidad: ['', [Validators.required]],
    valor: [null as number | null, [Validators.required, Validators.min(0), Validators.max(1000000)]],
  });
  /** Profesionales que se muestran en la tabla. */
  profesionales: Profesional[] = this.catalogo.obtenerProfesionales();
  /** Id del profesional en edición, o `null` si se crea uno nuevo. */
  editandoProfesional: number | null = null;
  /** Mensaje de estado de los profesionales. */
  msgProfesional = '';
  /** `true` si el mensaje de profesionales es un error. */
  errProfesional = false;

  // ---- Pacientes y usuarios ----
  /** Formulario de pacientes: nombre y correo. */
  formPaciente = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, sinSoloEspacios, Validators.maxLength(60)]],
    correo: ['', [Validators.required, Validators.email, Validators.pattern(FORMATO_CORREO)]],
  });
  /** Formulario de usuarios: nombre, correo y rol. */
  formUsuario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, sinSoloEspacios, Validators.maxLength(60)]],
    correo: ['', [Validators.required, Validators.email, Validators.pattern(FORMATO_CORREO)]],
    rol: ['paciente' as Rol, [Validators.required]],
  });
  /** Fichas de pacientes que se muestran en la lista. */
  pacientes: Ficha[] = this.fichas.listar('pacientes');
  /** Fichas de usuarios que se muestran en la lista. */
  usuarios: Ficha[] = this.fichas.listar('usuarios');
  /** Id del paciente en edición, o `null` si se crea uno nuevo. */
  editandoPaciente: number | null = null;
  /** Id del usuario en edición, o `null` si se crea uno nuevo. */
  editandoUsuario: number | null = null;
  /** Mensaje de estado de los pacientes. */
  msgPaciente = '';
  /** `true` si el mensaje de pacientes es un error. */
  errPaciente = false;
  /** Mensaje de estado de los usuarios. */
  msgUsuario = '';
  /** `true` si el mensaje de usuarios es un error. */
  errUsuario = false;

  /**
   * Crea o modifica un profesional, según si hay uno en edición.
   */
  guardarProfesional(): void {
    if (this.formProfesional.invalid) {
      this.formProfesional.markAllAsTouched();
      this.avisarProfesional('Completa nombre, especialidad y un valor válido (0 o más).', true);
      return;
    }
    const { nombre, especialidad, valor } = this.formProfesional.getRawValue();
    const lista = this.catalogo.obtenerProfesionales();
    const registro: Profesional = {
      id: this.editandoProfesional ?? Math.max(0, ...lista.map((p) => p.id)) + 1,
      nombre: nombre.trim(),
      especialidad,
      valor: Number(valor),
    };
    const i = lista.findIndex((p) => p.id === registro.id);
    if (i >= 0) lista[i] = registro;
    else lista.push(registro);
    this.catalogo.guardarProfesionales(lista);
    this.nuevoProfesional();
    this.profesionales = this.catalogo.obtenerProfesionales();
    this.avisarProfesional('Profesional guardado. Se reflejará al reservar.', false);
  }

  /**
   * Carga un profesional en el formulario para editarlo.
   * @param p Profesional elegido de la tabla.
   */
  editarProfesional(p: Profesional): void {
    this.editandoProfesional = p.id;
    this.formProfesional.setValue({ nombre: p.nombre, especialidad: p.especialidad, valor: p.valor });
    this.avisarProfesional(`Editando: ${p.nombre}`, false);
  }

  /**
   * Elimina un profesional después de pedir confirmación.
   * @param p Profesional elegido de la tabla.
   */
  eliminarProfesional(p: Profesional): void {
    if (!window.confirm(`¿Eliminar a ${p.nombre}?`)) return;
    this.catalogo.guardarProfesionales(this.catalogo.obtenerProfesionales().filter((x) => x.id !== p.id));
    if (this.editandoProfesional === p.id) this.nuevoProfesional();
    this.profesionales = this.catalogo.obtenerProfesionales();
    this.avisarProfesional('Profesional eliminado.', false);
  }

  /** Deja el formulario de profesionales vacío. */
  nuevoProfesional(): void {
    this.editandoProfesional = null;
    this.formProfesional.reset({ nombre: '', especialidad: '', valor: null });
  }

  /**
   * Crea o modifica una ficha de paciente.
   */
  guardarPaciente(): void {
    if (this.formPaciente.invalid) {
      this.formPaciente.markAllAsTouched();
      this.msgPaciente = 'Escribe un nombre y un correo con formato válido.';
      this.errPaciente = true;
      return;
    }
    const { nombre, correo } = this.formPaciente.getRawValue();
    if (!this.fichas.guardar('pacientes', { id: this.editandoPaciente ?? undefined, nombre, correo })) {
      this.msgPaciente = 'Ya existe una ficha con ese correo.';
      this.errPaciente = true;
      return;
    }
    this.editandoPaciente = null;
    this.formPaciente.reset();
    this.pacientes = this.fichas.listar('pacientes');
    this.msgPaciente = 'Paciente guardado.';
    this.errPaciente = false;
  }

  /**
   * Crea o modifica una ficha de usuario.
   */
  guardarUsuario(): void {
    if (this.formUsuario.invalid) {
      this.formUsuario.markAllAsTouched();
      this.msgUsuario = 'Escribe un nombre y un correo con formato válido.';
      this.errUsuario = true;
      return;
    }
    const { nombre, correo, rol } = this.formUsuario.getRawValue();
    if (!this.fichas.guardar('usuarios', { id: this.editandoUsuario ?? undefined, nombre, correo, rol })) {
      this.msgUsuario = 'Ya existe una ficha con ese correo.';
      this.errUsuario = true;
      return;
    }
    this.editandoUsuario = null;
    this.formUsuario.reset({ nombre: '', correo: '', rol: 'paciente' });
    this.usuarios = this.fichas.listar('usuarios');
    this.msgUsuario = 'Usuario guardado.';
    this.errUsuario = false;
  }

  /**
   * Carga una ficha en su formulario para editarla.
   * @param tipo `pacientes` o `usuarios`.
   * @param f Ficha elegida de la lista.
   */
  editarFicha(tipo: TipoFicha, f: Ficha): void {
    if (tipo === 'pacientes') {
      this.editandoPaciente = f.id;
      this.formPaciente.setValue({ nombre: f.nombre, correo: f.correo });
    } else {
      this.editandoUsuario = f.id;
      this.formUsuario.setValue({ nombre: f.nombre, correo: f.correo, rol: f.rol ?? 'paciente' });
    }
  }

  /**
   * Elimina una ficha después de pedir confirmación.
   * @param tipo `pacientes` o `usuarios`.
   * @param f Ficha elegida de la lista.
   */
  eliminarFicha(tipo: TipoFicha, f: Ficha): void {
    if (!window.confirm(`¿Eliminar a ${f.nombre}?`)) return;
    this.fichas.eliminar(tipo, f.id);
    if (tipo === 'pacientes') this.pacientes = this.fichas.listar('pacientes');
    else this.usuarios = this.fichas.listar('usuarios');
  }

  /**
   * Devuelve los datos de demostración a su estado inicial y cierra la sesión.
   */
  restablecer(): void {
    if (!window.confirm('¿Restablecer los datos de demostración?')) return;
    this.storage.restablecer();
    this.sesion.salir();
    void this.router.navigateByUrl('/');
  }

  /** `true` si el campo del formulario es inválido y ya fue tocado. */
  invalido(form: 'formProfesional' | 'formPaciente' | 'formUsuario', campo: string): boolean {
    const control = (this[form] as AbstractControl).get(campo);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  /** `true` si el campo del formulario tiene ese error de validación. */
  tieneError(form: 'formProfesional' | 'formPaciente' | 'formUsuario', campo: string, error: string): boolean {
    return !!(this[form] as AbstractControl).get(campo)?.hasError(error);
  }

  /** Muestra un mensaje en la sección de profesionales. */
  private avisarProfesional(texto: string, error: boolean): void {
    this.msgProfesional = texto;
    this.errProfesional = error;
  }
}
