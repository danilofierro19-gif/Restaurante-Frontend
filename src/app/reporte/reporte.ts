import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { EstadoPedidoPipe } from '../pipes/estado-pedido-pipe';
import { ReporteApi, ReporteDia } from './reporte-api';

@Component({
  selector: 'app-reporte',
  imports: [CurrencyPipe, EstadoPedidoPipe],
  template: `
    <section class="reporte">
      <header>
        <h1>Reporte del día</h1>
        <div class="acciones">
          <label>Fecha
            <input type="date" #f [value]="fecha()" (change)="cambiar(f.value)">
          </label>
          <button class="btn-imprimir" (click)="imprimir()">Guardar / Imprimir reporte</button>
        </div>
      </header>

      @if (error()) { <p class="error">{{ error() }}</p> }

      @if (reporte(); as r) {
        <p class="fecha-impresa">Fecha del reporte: {{ r.fecha }}</p>

        <div class="tarjetas">
          <div class="tarjeta"><span>Total vendido</span><strong>{{ r.totalVendido | currency }}</strong></div>
          <div class="tarjeta"><span>Pedidos</span><strong>{{ r.totalPedidos }}</strong></div>
          <div class="tarjeta"><span>Ticket promedio</span><strong>{{ r.ticketPromedio | currency }}</strong></div>
        </div>

        <h2>Top 5 de platos</h2>
        @if (r.topPlatos.length) {
          <table>
            <thead><tr><th>Plato</th><th>Cantidad</th><th>Total</th></tr></thead>
            <tbody>
              @for (p of r.topPlatos; track p.plato) {
                <tr><td>{{ p.plato }}</td><td>{{ p.cantidad }}</td><td>{{ p.total | currency }}</td></tr>
              }
            </tbody>
          </table>
        } @else { <p>No hay ventas en esta fecha.</p> }

        <h2>Pedidos por estado</h2>
        @for (e of r.porEstado; track e.estado) {
          <div class="fila">
            <span>{{ e.estado | estadoPedido }}</span>
            <div class="barra"><div class="relleno" [style.width.%]="porcentaje(e.cantidad)"></div></div>
            <span>{{ e.cantidad }}</span>
          </div>
        } @empty { <p>No hay pedidos en esta fecha.</p> }
      }
    </section>
  `,
  styles: `
    .reporte { max-width: 900px; margin: 0 auto; padding: 1.5rem; }
    header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
    .acciones { display: flex; gap: 1rem; align-items: center; flex-wrap: wrap; }
    .btn-imprimir { background: #d9232d; color: #fff; border: 0; border-radius: 6px;
      padding: .5rem 1rem; cursor: pointer; }
    .tarjetas { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin: 1rem 0; }
    .tarjeta { border: 1px solid #ddd; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; }
    .tarjeta strong { font-size: 1.6rem; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: .5rem; border-bottom: 1px solid #ddd; }
    .fila { display: grid; grid-template-columns: 140px 1fr 40px; gap: .75rem; align-items: center; margin: .4rem 0; }
    .barra { background: #eee; border-radius: 6px; height: 16px; overflow: hidden; }
    .relleno { background: #d9232d; height: 100%; }
    .error { color: #b00020; }
    .fecha-impresa { display: none; }

    /* El papel lo define la impresora; la página se adapta a su ancho */
    @page { margin: 12mm; }

    @media print {
      .btn-imprimir, input[type="date"], label { display: none; }
      .fecha-impresa { display: block; font-weight: bold; }
      .reporte { max-width: 100%; padding: 0; }
      .tarjetas { grid-template-columns: repeat(3, 1fr); }
      .tarjeta, tr, .fila { break-inside: avoid; }
      .relleno { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .barra { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      h2 { break-after: avoid; }
    }
  `,
})
export class Reporte {
  private api = inject(ReporteApi);

  fecha = signal(new Date().toLocaleDateString('en-CA'));   // AAAA-MM-DD local
  reporte = signal<ReporteDia | null>(null);
  error = signal('');

  maximo = computed(() =>
    Math.max(1, ...(this.reporte()?.porEstado.map(e => e.cantidad) ?? [])));

  constructor() { this.cargar(); }

  cambiar(valor: string) {
    if (!valor) return;          // evita mandar fecha vacía si borran el input
    this.fecha.set(valor);
    this.cargar();
  }

  cargar() {
    this.error.set('');
    this.api.dia(this.fecha()).subscribe({
      next: r => this.reporte.set(r),
      error: () => this.error.set('No se pudo cargar el reporte.'),
    });
  }

  porcentaje(cantidad: number) { return (cantidad / this.maximo()) * 100; }

  imprimir() { window.print(); }
}