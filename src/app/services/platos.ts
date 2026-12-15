import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Plato } from '../models/plato';

@Injectable({ providedIn: 'root' })
export class Platos {
  private http = inject(HttpClient);
  private url = '/api/platos';

  listar() {
    return this.http.get<Plato[]>(this.url);
  }

  obtener(id: number) {
    return this.http.get<Plato>(`${this.url}/${id}`);
  }

  crear(p: Omit<Plato, 'id'>) {
    return this.http.post<Plato>(this.url, p);
  }

  actualizar(id: number, p: Omit<Plato, 'id'>) {
    return this.http.put<Plato>(`${this.url}/${id}`, p);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
