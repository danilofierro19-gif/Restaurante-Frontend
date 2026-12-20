import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.estaLogueado() ? auth.token() : null;

  const conToken = token
    ? req.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
    : req;

  return next(conToken).pipe(
    catchError((err) => {
      if (err.status === 401) {
        auth.limpiar();
        router.navigate(['/login']);
      }
      return throwError(() => err);
    })
  );
};
