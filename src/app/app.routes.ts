import { Routes } from '@angular/router';
import { CartaP } from './carta-p/carta-p';
import { Inicio } from './inicio';
import { Pedido } from './pedido/pedido';
import { Login } from './pages/login/login';
import { Panel } from './pages/panel/panel';
import { Cocina } from './pages/cocina/cocina';
import { Mesero } from './pages/mesero/mesero';
import { SinPermiso } from './pages/sin-permiso/sin-permiso';
import { AdminPlatos } from './pages/admin-platos/admin-platos';
import { PlatoForm } from './pages/plato-form/plato-form';
import { PanelPedidos } from './pages/panel-pedidos/panel-pedidos';
import { Reporte } from './reporte/reporte';
import { authGuard } from './auth/auth.guard';
import { rolGuard } from './auth/rol-guard';
import { loginGuard } from './auth/login-guard';
import { AdminMesas } from './pages/admin-mesas/admin-mesas';
const soloAdmin = {
  canActivate: [rolGuard],
  data: { roles: ['Administrador'] },
};

export const routes: Routes = [
  { path: '', component: Inicio },
  { path: 'carta', component: CartaP },
  { path: 'pedido', component: Pedido },
  { path: 'menu', component: CartaP },
  { path: 'login', component: Login, canActivate: [loginGuard] },
  {
    path: 'panel',
    component: Panel,
    canActivate: [authGuard],
  },
  {
    path: 'pedidos',
    component: PanelPedidos,
    canActivate: [rolGuard],
    data: { roles: ['Administrador', 'Mesero', 'Cocina'] },
  },
  {
    path: 'mesero',
    component: Mesero,
    canActivate: [rolGuard],
    data: { roles: ['Mesero', 'Administrador'] },
  },
  {
    path: 'cocina',
    component: Cocina,
    canActivate: [rolGuard],
    data: { roles: ['Cocina', 'Administrador'] },
  },
  { path: 'sin-permiso', component: SinPermiso },
  { path: 'admin/platos', component: AdminPlatos, ...soloAdmin },
  { path: 'admin/platos/nuevo', component: PlatoForm, ...soloAdmin },
  { path: 'admin/platos/:id', component: PlatoForm, ...soloAdmin },
  { path: 'admin/mesas', component: AdminMesas, ...soloAdmin },
  { path: 'reporte', component: Reporte, ...soloAdmin },
  { path: '**', redirectTo: '' },
];
