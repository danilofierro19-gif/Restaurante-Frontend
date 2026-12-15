import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const inicioGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.estaLogueado()) {
    const destino = auth.inicio();
    if (destino !== '/' && destino !== '/login') {
      return router.createUrlTree([destino]);
    }
  }

  return true;
};
