import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Categoria } from '../../models/categoria';
import { Categorias } from '../../services/categorias';
import { mensajeDeError } from '../../services/errores';
import { Platos } from '../../services/platos';
import { alFallarImagen, IMAGEN_PLACEHOLDER } from '../../models/imagen-plato';
@Component({
  selector: 'app-plato-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './plato-form.html',
  styleUrl: './plato-form.css',
})
export class PlatoForm {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private platos = inject(Platos);
  private categoriasSrv = inject(Categorias);
  
  id = Number(this.route.snapshot.paramMap.get('id')) || null;

  cargando = signal(false);
  guardando = signal(false);
  error = signal('');
  errorCarga = signal('');
  categorias = signal<Categoria[]>([]);
  alFallar = alFallarImagen;
fotoActual = this.id ? `platos/${this.id}.jpg` : IMAGEN_PLACEHOLDER;
  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', [Validators.maxLength(250)]],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    categoriaId: [1, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    this.cargarCategorias();
    if (this.id) {
      this.cargarPlato(this.id);
    }
  }

  cargarCategorias() {
    this.categoriasSrv.listar().subscribe({
      next: (lista) => {
        this.categorias.set(lista);
        if (
          !this.id &&
          !this.form.dirty &&
          lista.length > 0 &&
          !lista.some((c) => c.id === this.form.controls.categoriaId.value)
        ) {
          this.form.patchValue({ categoriaId: lista[0].id });
          this.form.markAsPristine();
        }
      },
      error: () => {
        this.platos.listar().subscribe({
          next: (platos) => {
            const mapa = new Map<number, string>();
            for (const p of platos) {
              if (!mapa.has(p.categoriaId)) {
                mapa.set(
                  p.categoriaId,
                  p.categoria || `Categoría ${p.categoriaId}`
                );
              }
            }
            const derivadas: Categoria[] = Array.from(mapa.entries()).map(
              ([id, nombre]) => ({ id, nombre })
            );
            this.categorias.set(derivadas);
          },
        });
      },
    });
  }

  cargarPlato(id: number) {
    this.cargando.set(true);
    this.errorCarga.set('');
    this.platos.obtener(id).subscribe({
      next: (p) => {
        this.form.patchValue({
          nombre: p.nombre,
          descripcion: p.descripcion ?? '',
          precio: p.precio,
          categoriaId: p.categoriaId,
        });
        this.form.markAsPristine();
        this.cargando.set(false);
      },
      error: (e) => {
        this.errorCarga.set(mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.error.set('');
    const datos = this.form.getRawValue();

    const peticion$ = this.id
      ? this.platos.actualizar(this.id, datos)
      : this.platos.crear(datos);

    peticion$
      .pipe(finalize(() => this.guardando.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/admin/platos']),
        error: (e) => this.error.set(mensajeDeError(e)),
      });
  }
}
