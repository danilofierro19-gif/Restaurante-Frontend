import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginRespuesta, Usuario } from '../models/auth';

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);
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
      .pipe(tap((r) => this.guardar(r)));
  }

  private guardar(r: LoginRespuesta) {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', r.token);
      localStorage.setItem('expira', r.expira);
      localStorage.setItem('usuario', JSON.stringify(r.usuario));
    }
    this.usuario.set(r.usuario);
  }

  token() {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      return localStorage.getItem('token');
    } catch {
      return null;
    }
  }

  estaLogueado() {
    if (!isPlatformBrowser(this.platformId)) return false;
    try {
      const expira = localStorage.getItem('expira');
      return !!this.token() && !!expira && new Date(expira) > new Date();
    } catch {
      return false;
    }
  }

  limpiar() {
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem('token');
        localStorage.removeItem('expira');
        localStorage.removeItem('usuario');
      } catch {
        // Sin acceso a almacenamiento
      }
    }
    this.usuario.set(null);
  }

  salir() {
    this.limpiar();
    this.router.navigate(['/login']);
  }

  private leer(): Usuario | null {
    if (!this.estaLogueado()) {
      if (isPlatformBrowser(this.platformId)) {
        try {
          localStorage.removeItem('token');
          localStorage.removeItem('expira');
          localStorage.removeItem('usuario');
        } catch {
          // Ignorar errores de almacenamiento
        }
      }
      return null;
    }
    try {
      const u = localStorage.getItem('usuario');
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  }
}
