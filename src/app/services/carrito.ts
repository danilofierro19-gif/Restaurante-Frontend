import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ItemCarrito } from '../models/carrito';
import { Plato } from '../models/plato';

@Injectable({ providedIn: 'root' })
export class Carrito {
  private platformId = inject(PLATFORM_ID);
  private readonly clave = 'carrito';
  private readonly claveMesa = 'mesa';

  items = signal<ItemCarrito[]>(this.leer());
  mesa = signal<number | null>(this.leerMesa());

  cantidad = computed(() =>
    this.items().reduce((acc, item) => acc + item.cantidad, 0)
  );

  total = computed(() =>
    this.items().reduce(
      (acc, item) => acc + item.plato.precio * item.cantidad,
      0
    )
  );

  constructor() {
    effect(() => {
      const actual = this.items();
      if (!isPlatformBrowser(this.platformId)) return;
      try {
        localStorage.setItem(this.clave, JSON.stringify(actual));
      } catch {
        // Ignorar errores de almacenamiento
      }
    });
  }

  ponerMesa(n: number) {
    if (!Number.isInteger(n) || n <= 0) return;
    this.mesa.set(n);
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(this.claveMesa, String(n));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  limpiarMesa() {
    this.mesa.set(null);
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.removeItem(this.claveMesa);
    } catch {
      // Ignorar errores de almacenamiento
    }
  }

  agregar(plato: Plato) {
    this.items.update((lista) => {
      const existente = lista.find((item) => item.plato.id === plato.id);
      if (existente) {
        return lista.map((item) =>
          item.plato.id === plato.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...lista, { plato, cantidad: 1 }];
    });
  }

  cambiar(id: number, delta: number) {
    this.items.update((lista) =>
      lista
        .map((item) =>
          item.plato.id === id
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  nota(id: number, texto: string) {
    this.items.update((lista) =>
      lista.map((item) =>
        item.plato.id === id ? { ...item, nota: texto } : item
      )
    );
  }

  quitar(id: number) {
    this.items.update((lista) =>
      lista.filter((item) => item.plato.id !== id)
    );
  }

  vaciar() {
    this.items.set([]);
  }

  private leerMesa(): number | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    try {
      const raw = localStorage.getItem(this.claveMesa);
      if (!raw) return null;
      const n = Number(raw);
      return Number.isInteger(n) && n > 0 ? n : null;
    } catch {
      return null;
    }
  }

  private leer(): ItemCarrito[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const raw = localStorage.getItem(this.clave);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item): item is ItemCarrito =>
          !!item &&
          typeof item === 'object' &&
          !!(item as ItemCarrito).plato &&
          typeof (item as ItemCarrito).plato === 'object' &&
          typeof (item as ItemCarrito).plato.id === 'number' &&
          Number.isFinite((item as ItemCarrito).plato.id) &&
          typeof (item as ItemCarrito).plato.nombre === 'string' &&
          typeof (item as ItemCarrito).plato.precio === 'number' &&
          Number.isFinite((item as ItemCarrito).plato.precio) &&
          typeof (item as ItemCarrito).cantidad === 'number' &&
          Number.isFinite((item as ItemCarrito).cantidad) &&
          (item as ItemCarrito).cantidad > 0
      );
    } catch {
      return [];
    }
  }
}
