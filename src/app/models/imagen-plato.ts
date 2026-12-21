import { Plato } from './plato';

export const IMAGEN_PLACEHOLDER = 'platos/placeholder.svg';

export function rutaImagen(plato: Plato): string {
  return `platos/${plato.id}.jpg`;
}

export function alFallarImagen(evento: Event): void {
  const img = evento.target as HTMLImageElement;
  if (!img.src.endsWith(IMAGEN_PLACEHOLDER)) {
    img.src = IMAGEN_PLACEHOLDER;
  }
}