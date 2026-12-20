import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const rolGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (!auth.estaLogueado()) {
    auth.limpiar();
    return router.createUrlTree(['/login'], {
      queryParams: { volver: state.url },
    });
  }

  const roles = (route.data['roles'] as string[]) ?? [];
  if (auth.tieneRol(...roles)) {
    return true;
  }

  return router.createUrlTree(['/sin-permiso']);
};
