import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';
import { Usuario } from '../../models/auth';
import { mensajeDeError } from '../../services/pedidos';

@Component({
  selector: 'app-panel',
  imports: [RouterLink],
  templateUrl: './panel.html',
  styleUrl: './panel.css',
})
export class Panel {
  private http = inject(HttpClient);
  auth = inject(Auth);

  yo = signal<Usuario | null>(null);
  cargandoYo = signal(true);
  errorYo = signal('');

  personal = signal<Usuario[]>([]);
  cargandoPersonal = signal(false);
  errorPersonal = signal('');

  constructor() {
    this.cargarYo();
    if (this.auth.tieneRol('Administrador')) {
      this.cargarPersonal();
    }
  }

  cargarYo() {
    this.cargandoYo.set(true);
    this.errorYo.set('');
    this.http.get<Usuario>('/api/auth/yo').subscribe({
      next: (u) => {
        this.yo.set(u);
        this.cargandoYo.set(false);
      },
      error: (e) => {
        this.errorYo.set(mensajeDeError(e));
        this.cargandoYo.set(false);
      },
    });
  }

  cargarPersonal() {
    this.cargandoPersonal.set(true);
    this.errorPersonal.set('');
    this.http.get<Usuario[]>('/api/usuarios').subscribe({
      next: (usuarios) => {
        this.personal.set(usuarios);
        this.cargandoPersonal.set(false);
      },
      error: (e) => {
        this.errorPersonal.set(mensajeDeError(e));
        this.cargandoPersonal.set(false);
      },
    });
  }
}
