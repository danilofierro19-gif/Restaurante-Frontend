import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NuevoPedido, PedidoDto } from '../models/pedido';
import { EstadoPedidoPipe } from '../pipes/estado-pedido-pipe';
import { Carrito } from '../services/carrito';
import { mensajeDeError } from '../services/errores';
import { Pedidos } from '../services/pedidos';

@Component({
  imports: [CurrencyPipe, RouterLink, EstadoPedidoPipe],
  selector: 'app-pedido',
  styleUrl: './pedido.css',
  templateUrl: './pedido.html',
})
export class Pedido {
  private pedidosSrv = inject(Pedidos);
  carrito = inject(Carrito);

  observacion = signal('');
  enviando = signal(false);
  error = signal('');
  confirmado = signal<PedidoDto | null>(null);

  enviar() {
    if (this.enviando()) return;

    const mesa = this.carrito.mesa();
    if (!mesa) {
      this.error.set('Escanea el QR de tu mesa para enviar el pedido.');
      return;
    }

    const itemsCarrito = this.carrito.items();
    if (itemsCarrito.length === 0) return;

    const notasPlatos = itemsCarrito
      .map((i) => {
        const nota = i.nota?.trim();
        return nota ? `${i.plato.nombre}: ${nota}` : '';
      })
      .filter(Boolean);

    const obsGeneral = this.observacion().trim();
    if (obsGeneral) {
      notasPlatos.push(obsGeneral);
    }

    const textoObs = notasPlatos.join(' | ').slice(0, 200).trim();

    const payload: NuevoPedido = {
      mesaNumero: mesa,
      observacion: textoObs || null,
      items: itemsCarrito.map((i) => ({
        platoId: i.plato.id,
        cantidad: i.cantidad,
      })),
    };

    this.enviando.set(true);
    this.error.set('');

    this.pedidosSrv
      .enviar(payload)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (respuesta) => {
          this.confirmado.set(respuesta);
          this.carrito.vaciar();
          this.observacion.set('');
        },
        error: (e) => {
          const msg = mensajeDeError(e);
          this.error.set(msg);
          if (
            e instanceof HttpErrorResponse &&
            e.status === 404 &&
            msg.toLowerCase().includes('mesa')
          ) {
            this.carrito.limpiarMesa();
          }
        },
      });
  }
}
