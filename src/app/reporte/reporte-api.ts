import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface PlatoVendido { plato: string; cantidad: number; total: number; }
export interface EstadoConteo { estado: string; cantidad: number; }
export interface ReporteDia {
  fecha: string; totalPedidos: number; totalVendido: number;
  ticketPromedio: number; topPlatos: PlatoVendido[]; porEstado: EstadoConteo[];
}

@Injectable({ providedIn: 'root' })
export class ReporteApi {
  private http = inject(HttpClient);

  dia(fecha: string): Observable<ReporteDia> {
    return this.http.get<ReporteDia>('http://localhost:5153/reportes/dia',
      { params: new HttpParams().set('fecha', fecha) });
  }
}