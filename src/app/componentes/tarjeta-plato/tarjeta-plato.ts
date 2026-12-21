import { CurrencyPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { Plato } from '../../models/plato';
import { alFallarImagen, rutaImagen } from '../../models/imagen-plato';

@Component({
  selector: 'app-tarjeta-plato',
  imports: [CurrencyPipe],
  templateUrl: './tarjeta-plato.html',
  styleUrl: './tarjeta-plato.css',
})
export class TarjetaPlato {
  plato = input.required<Plato>();
  agregar = output<Plato>();

  foto = computed(() => rutaImagen(this.plato()));
  alFallar = alFallarImagen;
}