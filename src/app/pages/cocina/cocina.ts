import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Auth } from '../../services/auth';
import { Pedidos, mensajeDeError } from '../../services/pedidos';

@Component({
  selector: 'app-cocina',
  templateUrl: './cocina.html',
  styleUrl: './cocina.css',
})
export class Cocina implements OnDestroy {
  private pedidos = inject(Pedidos);
  private platformId = inject(PLATFORM_ID);
  private intervalo?: ReturnType<typeof setInterval>;

  auth = inject(Auth);
  lista = this.pedidos.lista;
  error = signal('');

  porPreparar = computed(() =>
    this.lista().filter((p) => p.estado === 'Confirmado')
  );
  enPreparacion = computed(() =>
    this.lista().filter((p) => p.estado === 'EnPreparacion')
  );

  constructor() {
    this.cargar();
    if (isPlatformBrowser(this.platformId)) {
      this.intervalo = setInterval(() => this.cargar(), 10000);
    }
  }

  cargar() {
    this.pedidos.activos().subscribe({
      next: () => this.error.set(''),
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  avanzar(id: number) {
    this.pedidos.avanzar(id).subscribe({
      next: () => this.cargar(),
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
