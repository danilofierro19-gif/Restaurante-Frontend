import { HttpErrorResponse } from '@angular/common/http';

export function mensajeDeError(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'No se pudo completar la acción.';
  }
  if (err.status === 0) return 'No hay conexión con la API.';
  if (err.status === 401) return 'Tu sesión expiró. Inicia sesión de nuevo.';
  if (err.status === 403) return 'Tu rol no puede hacer esto.';
  if (typeof err.error === 'string' && err.error) return err.error;
  return (
    err.error?.error ??
    err.error?.mensaje ??
    err.error?.detail ??
    err.error?.title ??
    'No se pudo completar la acción.'
  );
}
