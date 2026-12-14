import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { LoginRespuesta, Usuario } from '../models/auth';

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private url = '/api/auth';

  // Quién inició sesión (null = nadie). Se lee al abrir la app.
  usuario = signal<Usuario | null>(this.leer());
  rol = computed(() => this.usuario()?.rol ?? null);

  tieneRol(...roles: string[]): boolean {
    const rolActual = this.rol();
    return this.estaLogueado() && !!rolActual && roles.includes(rolActual);
  }

  inicio(): string {
    if (!this.estaLogueado()) {
      return '/login';
    }
    switch (this.rol()) {
      case 'Administrador':
        return '/panel';
      case 'Mesero':
        return '/mesero';
      case 'Cocina':
        return '/cocina';
      default:
        return '/login';
    }
  }

  login(correo: string, password: string) {
    return this.http
      .post<LoginRespuesta>(this.url + '/login', { correo, password })
      .pipe(tap(r => this.guardar(r)));
  }

  private guardar(r: LoginRespuesta) {
    localStorage.setItem('token', r.token);
    localStorage.setItem('expira', r.expira);
    localStorage.setItem('usuario', JSON.stringify(r.usuario));
    this.usuario.set(r.usuario);
  }

  token() {
    try { return localStorage.getItem('token'); } catch { return null; }
  }

  estaLogueado() {
  try {
    const expira = localStorage.getItem('expira');
    return !!this.token() && !!expira && new Date(expira) > new Date();
  } catch { return false; }
}

  salir() {
    localStorage.removeItem('token');
    localStorage.removeItem('expira');
    localStorage.removeItem('usuario');
    this.usuario.set(null);
  }

  private leer(): Usuario | null {
    try {
      const u = localStorage.getItem('usuario');
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  }
}