import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Auth } from '../../services/auth';
import { Usuario } from '../../models/auth';
import { mensajeDeError } from '../../services/pedidos';

@Component({
  selector: 'app-panel',
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel {
  private http = inject(HttpClient);
  private router = inject(Router);
  auth = inject(Auth);

  // Ruta protegida de la API: solo responde 200 si llega el token
  yo = toSignal(this.http.get<Usuario>('/api/auth/yo'));
  personal = signal<Usuario[]>([]);
  errorPersonal = signal('');

  constructor() {
    if (this.auth.tieneRol('Administrador')) {
      this.cargarPersonal();
    }
  }

  cargarPersonal() {
    this.errorPersonal.set('');
    this.http.get<Usuario[]>('/api/usuarios').subscribe({
      next: (usuarios) => this.personal.set(usuarios),
      error: (e) => this.errorPersonal.set(mensajeDeError(e)),
    });
  }

  salir() {
    this.auth.salir();
    this.router.navigate(['/login']);
  }
}
