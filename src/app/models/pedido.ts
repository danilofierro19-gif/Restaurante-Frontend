export type EstadoPedido =
  | 'Pendiente'
  | 'Confirmado'
  | 'EnPreparacion'
  | 'Listo'
  | 'Entregado';

export interface ItemPedido {
  platoId: number;
  cantidad: number;
}

export interface NuevoPedido {
  mesaNumero: number;
  observacion?: string | null;
  items: ItemPedido[];
}

export interface PedidoDto {
  id: number;
  mesa: number;
  estado: EstadoPedido | string;
  total: number;
}
