import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TarjetaPlato } from '../componentes/tarjeta-plato/tarjeta-plato';
import { Plato } from '../models/plato';
import { Carrito } from '../services/carrito';
import { mensajeDeError } from '../services/errores';
import { Platos } from '../services/platos';

@Component({
  selector: 'app-carta-p',
  imports: [CurrencyPipe, RouterLink, TarjetaPlato],
  styleUrl: './carta-p.css',
  templateUrl: './carta-p.html',
})
export class CartaP {
  private platosSrv = inject(Platos);
  private route = inject(ActivatedRoute);
  carrito = inject(Carrito);

  platos = signal<Plato[]>([]);
  cargando = signal(true);
  error = signal('');

  constructor() {
    const mesaParam = this.route.snapshot.queryParamMap.get('mesa');
    if (mesaParam !== null && mesaParam.trim() !== '') {
      const mesa = Number(mesaParam);
      if (Number.isInteger(mesa) && mesa > 0) {
        this.carrito.ponerMesa(mesa);
      }
    }
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.platosSrv.listar().subscribe({
      next: (lista) => {
        this.platos.set(lista);
        this.cargando.set(false);
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }
}
