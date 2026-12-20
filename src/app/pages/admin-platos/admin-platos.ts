import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Categoria } from '../../models/categoria';
import { Plato } from '../../models/plato';
import { Categorias } from '../../services/categorias';
import { mensajeDeError } from '../../services/errores';
import { Platos } from '../../services/platos';

@Component({
  selector: 'app-admin-platos',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './admin-platos.html',
  styleUrl: './admin-platos.css',
})
export class AdminPlatos {
  private platosSrv = inject(Platos);
  private categoriasSrv = inject(Categorias);

  lista = signal<Plato[]>([]);
  categoriasApi = signal<Categoria[]>([]);
  busqueda = signal('');
  categoria = signal('');
  cargando = signal(true);
  porBorrar = signal<number | null>(null);
  eliminandoId = signal<number | null>(null);
  error = signal('');

  categoriasPorId = computed(
    () => new Map(this.categoriasApi().map((c) => [c.id, c.nombre]))
  );

  categorias = computed(() => {
    const unicas = new Set(
      this.lista().map((p) => this.nombreCategoria(p))
    );
    return Array.from(unicas).sort((a, b) => a.localeCompare(b, 'es'));
  });

  filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const cat = this.categoria();
    return this.lista().filter((p) => {
      const coincideTexto =
        !texto || p.nombre.toLowerCase().includes(texto);
      const coincideCategoria =
        !cat || this.nombreCategoria(p) === cat;
      return coincideTexto && coincideCategoria;
    });
  });

  constructor() {
    this.cargarCategorias();
    this.cargar();
  }

  cargarCategorias() {
    this.categoriasSrv.listar().subscribe({
      next: (cats) => this.categoriasApi.set(cats),
      error: () => {
        // Si falla la carga de categorías, se usa p.categoria o el id como respaldo
      },
    });
  }

  cargar() {
    this.cargando.set(true);
    this.error.set('');
    this.platosSrv.listar().subscribe({
      next: (platos) => {
        this.lista.set(platos);
        this.cargando.set(false);
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }

  nombreCategoria(p: Plato): string {
    return (
      p.categoria?.trim() ||
      this.categoriasPorId().get(p.categoriaId) ||
      `Categoría ${p.categoriaId}`
    );
  }

  confirmarEliminar(p: Plato) {
    if (this.eliminandoId() !== null) return;

    this.eliminandoId.set(p.id);
    this.error.set('');
    this.platosSrv
      .eliminar(p.id)
      .pipe(finalize(() => this.eliminandoId.set(null)))
      .subscribe({
        next: () => {
          this.lista.update((items) => items.filter((item) => item.id !== p.id));
          this.porBorrar.set(null);
        },
        error: (e) => this.error.set(mensajeDeError(e)),
      });
  }
}
