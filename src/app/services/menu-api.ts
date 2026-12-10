import { inject, Injectable } from '@angular/core';
import { Plato } from '../plato';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class MenuApi {
    private http = inject(HttpClient);

    // Agrega la ruta del endpoint al final de la URL base
    private url = 'http://localhost:5153/platos';

    platos() {
        return this.http.get<Plato[]>(this.url);
    }
}