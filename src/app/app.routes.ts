import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Menu } from './pages/menu/menu';
import { Login } from './pages/login/login';
import { Panel } from './pages/panel/panel';
import { Reporte } from './reporte/reporte';
import { authGuard } from './auth/auth.guard';
import { rolGuard } from './auth/rol-guard';

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'carta', component: CartaP },
  { path: 'pedido', component: Pedido },
  { path: 'menu', component: Menu },          // público (QR)
  { path: 'login', component: Login },        // público
  { path: 'panel', component: Panel,
    canActivate: [authGuard] },               // protegido: solo con sesión
  { path: 'reporte', component: Reporte,
    canActivate: [rolGuard],
    data: { roles: ['Administrador'] } },     // protegido: solo Administrador
];