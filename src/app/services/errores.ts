import { HttpErrorResponse } from '@angular/common/http';

function mensajeDeCuerpo(err: HttpErrorResponse): string | null {
  if (typeof err.error === 'string' && err.error.trim()) {
    return err.error;
  }
  const msg =
    err.error?.error ??
    err.error?.mensaje ??
    err.error?.detail;
  return typeof msg === 'string' && msg.trim() ? msg : null;
}

export function mensajeDeError(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'No se pudo completar la acción.';
  }

  switch (err.status) {
    case 0:
      return 'No hay conexión con la API.';
    case 400:
      return mensajeDeCuerpo(err) ?? 'Datos no válidos.';
    case 401:
      return 'Tu sesión venció. Inicia sesión otra vez.';
    case 403:
      return 'Tu rol no puede hacer esta acción.';
    case 404:
      return mensajeDeCuerpo(err) ?? 'El recurso no existe.';
    case 409:
      return mensajeDeCuerpo(err) ?? 'Error inesperado (409).';
    default:
      return `Error inesperado (${err.status}).`;
  }
}
