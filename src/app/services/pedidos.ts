import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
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
import { NuevoPedido, PedidoDto } from '../models/pedido';
import { Auth } from './auth';
import { mensajeDeError } from './errores';

export { mensajeDeError } from './errores';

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

  enviar(p: NuevoPedido) {
    return this.http.post<PedidoDto>(this.url, p);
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
