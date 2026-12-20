import { CurrencyPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { Plato } from '../../models/plato';

@Component({
  selector: 'app-tarjeta-plato',
  imports: [CurrencyPipe],
  templateUrl: './tarjeta-plato.html',
  styleUrl: './tarjeta-plato.css',
})
export class TarjetaPlato {
  plato = input.required<Plato>();
  agregar = output<Plato>();
}
