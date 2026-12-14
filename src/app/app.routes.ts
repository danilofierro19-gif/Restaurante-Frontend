import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Menu } from './pages/menu/menu';
import { Login } from './pages/login/login';
import { Panel } from './pages/panel/panel';
import { Cocina } from './pages/cocina/cocina';
import { Mesero } from './pages/mesero/mesero';
import { SinPermiso } from './pages/sin-permiso/sin-permiso';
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
  { path: 'mesero', component: Mesero,
    canActivate: [rolGuard],
    data: { roles: ['Mesero', 'Administrador'] } },
  { path: 'cocina', component: Cocina,
    canActivate: [rolGuard],
    data: { roles: ['Cocina', 'Administrador'] } },
  { path: 'sin-permiso', component: SinPermiso }, // público
  { path: 'reporte', component: Reporte,
    canActivate: [rolGuard],
    data: { roles: ['Administrador'] } },     // protegido: solo Administrador
  { path: '**', redirectTo: '' },
];