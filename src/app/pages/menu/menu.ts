import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { Categoria } from '../../models/categoria';
import { Plato } from '../../models/plato';
import { Categorias } from '../../services/categorias';
import { mensajeDeError } from '../../services/errores';
import { Platos } from '../../services/platos';
import { alFallarImagen, rutaImagen } from '../../models/imagen-plato';

export interface GrupoCategoria {
  categoria: string;
  platos: Plato[];
}

@Component({
  selector: 'app-menu',
  imports: [CurrencyPipe],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  private platosSrv = inject(Platos);
  private categoriasSrv = inject(Categorias);
  
  rutaImagen = rutaImagen;
  alFallar = alFallarImagen;
  platos = signal<Plato[]>([]);
  categorias = signal<Categoria[]>([]);
  cargando = signal(true);
  error = signal('');
  
  grupos = computed<GrupoCategoria[]>(() => {
    const mapaCategorias = new Map(
      this.categorias().map((c) => [c.id, c.nombre])
    );
    const agrupados = new Map<string, Plato[]>();

    for (const plato of this.platos()) {
      const nombreCategoria =
        plato.categoria?.trim() ||
        mapaCategorias.get(plato.categoriaId) ||
        `Categoría ${plato.categoriaId}`;

      const lista = agrupados.get(nombreCategoria);
      if (lista) {
        lista.push(plato);
      } else {
        agrupados.set(nombreCategoria, [plato]);
      }
    }

    return Array.from(agrupados.entries()).map(([categoria, platos]) => ({
      categoria,
      platos,
    }));
  });

  constructor() {
    this.cargarCategorias();
    this.cargar();
  }

  cargarCategorias() {
    this.categoriasSrv.listar().subscribe({
      next: (cats) => this.categorias.set(cats),
      error: () => {
        // Si falla categorías, se usa plato.categoria o el respaldo por id
      },
    });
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
