import { Pipe, PipeTransform } from '@angular/core';

const ETIQUETAS_ESTADO: Record<string, string> = {
  Pendiente: 'Pendiente',
  Confirmado: 'Confirmado',
  EnPreparacion: 'En preparación',
  Listo: 'Listo',
  Entregado: 'Entregado',
};

export function formatearEstadoPedido(estado: string | null | undefined): string {
  if (!estado) return '';
  if (ETIQUETAS_ESTADO[estado]) {
    return ETIQUETAS_ESTADO[estado];
  }
  const conEspacios = estado
    .replace(/([a-z\u00e0-\u00fc])([A-Z])/g, '$1 $2')
    .replace(/cion\b/g, 'ción');
  return conEspacios.charAt(0).toUpperCase() + conEspacios.slice(1).toLowerCase();
}

@Pipe({
  name: 'estadoPedido',
})
export class EstadoPedidoPipe implements PipeTransform {
  transform(estado: string | null | undefined): string {
    return formatearEstadoPedido(estado);
  }
}
