import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const rolGuard: CanActivateFn = (route) => {
  const usuario = inject(Auth).usuario();
  const router = inject(Router);
  const roles = (route.data['roles'] as string[]) ?? [];

  if (!usuario) return router.createUrlTree(['/login']);
  return roles.includes(usuario.rol) ? true : router.createUrlTree(['/']);
};