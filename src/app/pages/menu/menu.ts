import { Component, inject } from '@angular/core';

import { CurrencyPipe } from '@angular/common';

import { toSignal } from '@angular/core/rxjs-interop';

import { MenuApi } from '../../services/menu-api';

@Component({

  selector: 'app-menu', imports: [CurrencyPipe],

  templateUrl: './menu.html', styleUrl: './menu.css',

})

export class Menu {

  private api = inject(MenuApi);

  platos = toSignal(this.api.platos(),

    { initialValue: [] });

}