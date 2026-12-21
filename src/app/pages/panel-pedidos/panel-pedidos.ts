import { CurrencyPipe, isPlatformBrowser } from '@angular/common';
import {
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, exhaustMap, filter, finalize, interval, tap } from 'rxjs';
import { PedidoDto } from '../../models/pedido';
import { EstadoPedidoPipe } from '../../pipes/estado-pedido-pipe';
import { Auth } from '../../services/auth';
import { mensajeDeError } from '../../services/errores';
import { Pedidos } from '../../services/pedidos';

interface PasoFlujo {
  accion: string;
  rol: string;
}

const SIGUIENTE: Record<string, PasoFlujo> = {
  Pendiente: { accion: 'Confirmar', rol: 'Mesero' },
  Confirmado: { accion: 'Preparar', rol: 'Cocina' },
  EnPreparacion: { accion: 'Marcar listo', rol: 'Cocina' },
  Listo: { accion: 'Entregar', rol: 'Mesero' },
};

@Component({
  selector: 'app-panel-pedidos',
  imports: [CurrencyPipe, EstadoPedidoPipe],
  templateUrl: './panel-pedidos.html',
  styleUrl: './panel-pedidos.css',
})
export class PanelPedidos {
  private pedidosSrv = inject(Pedidos);
  private platformId = inject(PLATFORM_ID);
  auth = inject(Auth);

  private pendientesAnteriores: number | null = null;

  lista = signal<PedidoDto[]>([]);
  cargando = signal(true);
  actualizando = signal(false);
  procesandoId = signal<number | null>(null);
  avisoNuevo = signal(false);
  error = signal('');

  pendientes = computed(() =>
    this.lista().filter((p) => p.estado === 'Pendiente')
  );
  confirmados = computed(() =>
    this.lista().filter((p) => p.estado === 'Confirmado')
  );
  enPreparacion = computed(() =>
    this.lista().filter((p) => p.estado === 'EnPreparacion')
  );
  listos = computed(() =>
    this.lista().filter((p) => p.estado === 'Listo')
  );

  columnas = computed(() => {
    const todas = [
      { estado: 'Pendiente', clase: 'estado-pendiente', pill: 'pill-alerta', pedidos: this.pendientes() },
      { estado: 'Confirmado', clase: 'estado-confirmado', pill: 'pill-primario', pedidos: this.confirmados() },
      { estado: 'EnPreparacion', clase: 'estado-preparacion', pill: 'pill-primario', pedidos: this.enPreparacion() },
      { estado: 'Listo', clase: 'estado-listo', pill: 'pill-exito', pedidos: this.listos() },
    ];
    if (this.auth.rol() === 'Cocina') {
      return todas.filter(
        (c) => c.estado === 'Confirmado' || c.estado === 'EnPreparacion'
      );
    }
    return todas;
  });

  totalVisible = computed(() =>
    this.columnas().reduce((acc, col) => acc + col.pedidos.length, 0)
  );

  constructor() {
    this.cargar(true);

    if (isPlatformBrowser(this.platformId)) {
      interval(10000)
        .pipe(
          takeUntilDestroyed(),
          filter(() => !this.actualizando()),
          exhaustMap(() => this.obtenerActivos(false))
        )
        .subscribe();
    }
  }

  cargar(mostrarCarga = false) {
    if (this.actualizando()) return;
    this.obtenerActivos(mostrarCarga).subscribe();
  }

  private obtenerActivos(mostrarCarga: boolean) {
    if (mostrarCarga) {
      this.cargando.set(true);
    }
    this.actualizando.set(true);
    return this.pedidosSrv.activos().pipe(
      tap((nuevos) => {
        const pendientesActuales = nuevos.filter(
          (p) => p.estado === 'Pendiente'
        ).length;
        if (
          this.pendientesAnteriores !== null &&
          pendientesActuales > this.pendientesAnteriores
        ) {
          this.avisoNuevo.set(true);
        }
        this.pendientesAnteriores = pendientesActuales;
        this.lista.set(nuevos);
        this.error.set('');
      }),
      catchError((e) => {
        this.error.set(mensajeDeError(e));
        return EMPTY;
      }),
      finalize(() => {
        this.cargando.set(false);
        this.actualizando.set(false);
      })
    );
  }

  meToca(p: PedidoDto): boolean {
    const paso = SIGUIENTE[p.estado];
    return !!paso && this.auth.tieneRol(paso.rol);
  }

  siguienteAccion(p: PedidoDto): string {
    return SIGUIENTE[p.estado]?.accion ?? 'Avanzar';
  }

  siguienteRol(p: PedidoDto): string {
    return SIGUIENTE[p.estado]?.rol ?? '';
  }

  avanzar(p: PedidoDto) {
    if (this.procesandoId() !== null) return;
    this.procesandoId.set(p.id);
    this.error.set('');

    this.pedidosSrv
      .avanzar(p.id)
      .pipe(finalize(() => this.procesandoId.set(null)))
      .subscribe({
        next: (actualizado) => {
          this.lista.update((items) =>
            items
              .map((x) => (x.id === actualizado.id ? actualizado : x))
              .filter((x) => x.estado !== 'Entregado')
          );
          this.pendientesAnteriores = this.pendientes().length;
        },
        error: (e) => this.error.set(mensajeDeError(e)),
      });
  }
}
