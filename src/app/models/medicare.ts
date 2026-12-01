// Interfaces TypeScript: describen la forma de los datos de MediCare.

/** Especialidad médica que ofrece el centro. */
export interface EspecialidadMedica {
  /** Identificador único. */
  id: number;
  /** Texto para la URL: `/especialidad/:slug`. */
  slug: string;
  /** Nombre que se muestra. */
  nombre: string;
  /** Descripción corta. */
  descripcion: string;
  /** Ruta de la imagen. */
  imagen: string;
}

/** Servicio que ofrece una especialidad. */
export interface ServicioMedico {
  /** Identificador único, usado en la URL: `/servicio/:id`. */
  id: number;
  /** `slug` de la especialidad a la que pertenece. */
  especialidadSlug: string;
  /** Emoji que acompaña al servicio. */
  icono: string;
  /** Nombre que se muestra. */
  nombre: string;
  /** Descripción corta. */
  descripcion: string;
  /** Precio en pesos chilenos. */
  precio: number;
  /** `true` si el servicio tiene descuento. */
  conDescuento: boolean;
}

/** Perfiles de usuario de la aplicación. El médico actúa como administrador. */
export type Rol = 'paciente' | 'medico';

/** Cuenta de acceso de demostración. Las claves son ficticias y públicas. */
export interface CuentaDemo {
  /** Correo con el que se inicia sesión. */
  correo: string;
  /** Clave de la cuenta. */
  clave: string;
  /** Rol que tendrá la sesión. */
  rol: Rol;
  /** Nombre que se muestra en el menú. */
  nombre: string;
}

/** Datos que se recuerdan de la sesión activa. Nunca incluye la clave. */
export interface SesionActiva {
  /** Rol de la sesión. */
  rol: Rol;
  /** Correo del usuario. */
  correo: string;
  /** Nombre del usuario. */
  nombre: string;
}

/** Datos editables del perfil de un usuario. El correo es el identificador. */
export interface Perfil {
  /** Correo del usuario, identificador del perfil. */
  correo: string;
  /** Nombre completo. */
  nombre: string;
  /** Teléfono, puede quedar vacío. */
  telefono: string;
  /** Dirección, puede quedar vacía. */
  direccion: string;
}

/** Hora reservada por un paciente con un profesional. */
export interface Reserva {
  /** Identificador único. */
  id: number;
  /** Correo de quien hizo la reserva. */
  correo: string;
  /** Nombre del paciente. */
  paciente: string;
  /** Nombre de la especialidad. */
  especialidad: string;
  /** Nombre del profesional. */
  especialista: string;
  /** Fecha en formato YYYY-MM-DD. */
  fecha: string;
  /** Hora en formato HH:MM. */
  hora: string;
  /** Valor de la consulta en pesos chilenos. */
  valor: number;
  /** Estado de la reserva, por ejemplo `Confirmada`. */
  estado: string;
}

/** Ficha que administra el médico: paciente o usuario. Solo los usuarios tienen rol. */
export interface Ficha {
  /** Identificador único. */
  id: number;
  /** Nombre completo. */
  nombre: string;
  /** Correo, único dentro de su colección. */
  correo: string;
  /** Rol, solo para las fichas de usuarios. */
  rol?: Rol;
}

/** Profesional que atiende en el centro. */
export interface Profesional {
  /** Identificador único. */
  id: number;
  /** Nombre que se muestra. */
  nombre: string;
  /** Nombre de la especialidad en la que atiende. */
  especialidad: string;
  /** Valor de la consulta en pesos chilenos. */
  valor: number;
}
