export interface Plato {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  categoriaId: number;
  disponible?: boolean;
  categoria?: string;
}

export type PlatoFormPayload = Omit<Plato, 'id'>;
