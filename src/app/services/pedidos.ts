import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import {
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { tap } from 'rxjs';
import { PedidoDto } from '../models/pedido';
import { Auth } from './auth';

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
    'No se pudo completar la acción.'
  );
}

@Injectable({ providedIn: 'root' })
export class Pedidos implements OnDestroy {
  private http = inject(HttpClient);
  private auth = inject(Auth);
  private platformId = inject(PLATFORM_ID);
  private url = '/api/pedidos';
  private intervalo?: ReturnType<typeof setInterval>;

  lista = signal<PedidoDto[]>([]);
  cantidadActivos = computed(
    () =>
      this.lista().filter(
        (p) => p.estado === 'Confirmado' || p.estado === 'EnPreparacion'
      ).length
  );

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      effect(() => {
        const usuario = this.auth.usuario();
        if (
          usuario &&
          this.auth.tieneRol('Administrador', 'Mesero', 'Cocina')
        ) {
          this.refrescar();
          this.iniciarRefresco();
        } else {
          this.detenerRefresco();
          this.lista.set([]);
        }
      });
    }
  }

  activos() {
    return this.http
      .get<PedidoDto[]>(`${this.url}/activos`)
      .pipe(tap((pedidos) => this.lista.set(pedidos)));
  }

  avanzar(id: number) {
    return this.http.patch<PedidoDto>(`${this.url}/${id}/avanzar`, {});
  }

  mensajeDeError(err: unknown): string {
    return mensajeDeError(err);
  }

  refrescar() {
    if (!this.auth.tieneRol('Administrador', 'Mesero', 'Cocina')) {
      return;
    }
    this.activos().subscribe({
      error: () => {
        // El refresco en segundo plano no interrumpe la navegación actual
      },
    });
  }

  private iniciarRefresco() {
    if (this.intervalo) return;
    this.intervalo = setInterval(() => this.refrescar(), 10000);
  }

  private detenerRefresco() {
    if (!this.intervalo) return;
    clearInterval(this.intervalo);
    this.intervalo = undefined;
  }

  ngOnDestroy() {
    this.detenerRefresco();
  }
}
