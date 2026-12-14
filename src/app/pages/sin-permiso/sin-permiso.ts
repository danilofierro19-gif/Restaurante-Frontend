import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-sin-permiso',
  imports: [RouterLink],
  templateUrl: './sin-permiso.html',
  styleUrl: './sin-permiso.css',
})
export class SinPermiso {
  auth = inject(Auth);
}
