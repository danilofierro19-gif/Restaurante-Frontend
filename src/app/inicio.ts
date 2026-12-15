import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="hero-tarjeta">
        <p class="hero-etiqueta">Cocina ecuatoriana &middot; Servicio en mesa</p>
        <h1>Restaurante ITQ</h1>
        <p class="hero-descripcion">
          Consulta nuestra carta actualizada desde tu mesa o ingresa al portal
          del personal para gestionar pedidos y cocina en tiempo real.
        </p>
        <div class="hero-acciones">
          <a class="btn btn-primario btn-grande" routerLink="/menu">Ver menú</a>
          <a class="btn btn-secundario btn-grande" routerLink="/login">Acceso personal</a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .hero {
      min-height: calc(100vh - 120px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
    }

    .hero-tarjeta {
      max-width: 680px;
      width: 100%;
      background: var(--color-superficie);
      border: 1px solid var(--color-borde);
      border-radius: var(--radio);
      box-shadow: var(--sombra);
      padding: 3rem 2.25rem;
      text-align: center;
    }

    .hero-etiqueta {
      margin: 0 0 0.75rem;
      font-size: 0.85rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--color-primario);
    }

    h1 {
      font-size: clamp(2.2rem, 5vw, 3.25rem);
      margin-bottom: 1rem;
      line-height: 1.15;
    }

    .hero-descripcion {
      max-width: 520px;
      margin: 0 auto 2rem;
      color: var(--color-texto-suave);
      font-size: 1.05rem;
    }

    .hero-acciones {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .btn-grande {
      padding: 0.9rem 1.8rem;
      font-size: 1.05rem;
      min-width: 190px;
    }

    @media (max-width: 600px) {
      .hero-tarjeta {
        padding: 2rem 1.25rem;
      }

      .btn-grande {
        width: 100%;
      }
    }
  `,
})
export class Inicio {}
