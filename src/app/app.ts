import { Component, inject, signal } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { Auth } from './services/auth';
import { Carrito } from './services/carrito';
import { Pedidos } from './services/pedidos';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private router = inject(Router);
  auth = inject(Auth);
  carrito = inject(Carrito);
  pedidos = inject(Pedidos);
  protected readonly title = signal('RestauranteItq');

  salir() {
    this.auth.salir();
    this.router.navigate(['/login']);
  }
}
