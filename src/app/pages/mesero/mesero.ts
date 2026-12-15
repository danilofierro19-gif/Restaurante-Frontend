import { CurrencyPipe, isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { finalize } from 'rxjs';
import { EstadoPedidoPipe } from '../../pipes/estado-pedido-pipe';
import { Auth } from '../../services/auth';
import { Pedidos, mensajeDeError } from '../../services/pedidos';

@Component({
  selector: 'app-mesero',
  imports: [CurrencyPipe, EstadoPedidoPipe],
  templateUrl: './mesero.html',
  styleUrl: './mesero.css',
})
export class Mesero implements OnDestroy {
  private pedidos = inject(Pedidos);
  private platformId = inject(PLATFORM_ID);
  private intervalo?: ReturnType<typeof setInterval>;

  auth = inject(Auth);
  lista = this.pedidos.lista;
  cargando = signal(true);
  procesandoId = signal<number | null>(null);
  error = signal('');

  porConfirmar = computed(() =>
    this.lista().filter((p) => p.estado === 'Pendiente')
  );
  enCocina = computed(() =>
    this.lista().filter(
      (p) => p.estado === 'Confirmado' || p.estado === 'EnPreparacion'
    )
  );
  listos = computed(() =>
    this.lista().filter((p) => p.estado === 'Listo')
  );

  constructor() {
    this.cargar(true);
    if (isPlatformBrowser(this.platformId)) {
      this.intervalo = setInterval(() => this.cargar(false), 10000);
    }
  }

  cargar(mostrarCarga = false) {
    if (mostrarCarga) {
      this.cargando.set(true);
    }
    this.pedidos.activos().subscribe({
      next: () => {
        this.error.set('');
        this.cargando.set(false);
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }

  avanzar(id: number) {
    if (this.procesandoId() !== null) return;
    this.procesandoId.set(id);
    this.pedidos
      .avanzar(id)
      .pipe(finalize(() => this.procesandoId.set(null)))
      .subscribe({
        next: () => this.cargar(false),
        error: (e) => this.error.set(mensajeDeError(e)),
      });
  }

  ngOnDestroy() {
    if (this.intervalo) {
      clearInterval(this.intervalo);
      this.intervalo = undefined;
    }
  }
}
