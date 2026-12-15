import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Categoria } from '../models/categoria';

@Injectable({ providedIn: 'root' })
export class Categorias {
  private http = inject(HttpClient);
  private url = '/api/categorias';

  listar() {
    return this.http.get<Categoria[]>(this.url);
  }
}
