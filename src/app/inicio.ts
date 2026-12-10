import { Component } from "@angular/core";
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <h1>¡Hola, Mundo!</h1>
    <p>Estudiantes bienvenidos</p>
    <button type="button" routerLink="/carta">Ver Carta</button>
      <button type="button" routerLink="/pedido">Ver Pedido</button>
  `
})
export class Inicio {}