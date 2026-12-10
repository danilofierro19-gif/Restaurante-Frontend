import { Component, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Auth } from '../../services/auth';
import { Usuario } from '../../models/auth';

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
  yo = toSignal(this.http.get<Usuario>('http://localhost:5153/auth/yo'));

  salir() {
    this.auth.salir();
    this.router.navigate(['/login']);
  }
}