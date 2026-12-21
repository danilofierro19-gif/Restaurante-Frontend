import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Mesa } from '../models/mesa';

@Injectable({ providedIn: 'root' })
export class Mesas {
  private http = inject(HttpClient);
  private url = '/api/mesas';

  listar() {
    return this.http.get<Mesa[]>(this.url);
  }

  // El QR exige token: se pide con HttpClient (el interceptor lo pone) y llega como imagen.
  qr(id: number) {
    return this.http.get(`${this.url}/${id}/qr`, { responseType: 'blob' });
  }
}