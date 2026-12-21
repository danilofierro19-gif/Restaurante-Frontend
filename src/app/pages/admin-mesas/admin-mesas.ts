import { Component, OnDestroy, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Mesa } from '../../models/mesa';
import { Mesas } from '../../services/mesas';
import { mensajeDeError } from '../../services/errores';

interface MesaQr extends Mesa {
  qrRaw: string | null;
  qrSafe: SafeUrl | null;
  qrError: string;
}

@Component({
  selector: 'app-admin-mesas',
  templateUrl: './admin-mesas.html',
  styleUrl: './admin-mesas.css',
})
export class AdminMesas implements OnDestroy {
  private api = inject(Mesas);
  private sanitizer = inject(DomSanitizer);
  private esNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  private destruido = false;

  mesas = signal<MesaQr[]>([]);
  cargando = signal(true);
  error = signal('');
  hayQr = computed(() => this.mesas().some((m) => !!m.qrRaw));

  constructor() {
    if (this.esNavegador) {
      this.cargar();
    }
  }

  cargar() {
    this.liberar();
    this.cargando.set(true);
    this.error.set('');
    this.api.listar().subscribe({
      next: (lista) => {
        const mesas: MesaQr[] = [...lista]
          .sort((a, b) => a.numero - b.numero)
          .map((m) => ({ ...m, qrRaw: null, qrSafe: null, qrError: '' }));
        this.mesas.set(mesas);
        this.cargando.set(false);
        mesas.forEach((m) => this.cargarQr(m.id));
      },
      error: (e) => {
        this.error.set(mensajeDeError(e));
        this.cargando.set(false);
      },
    });
  }

  cargarQr(id: number) {
    this.actualizar(id, { qrError: '' });
    this.api.qr(id).subscribe({
      next: (blob) => {
        const raw = URL.createObjectURL(blob);
        if (this.destruido) {
          URL.revokeObjectURL(raw);
          return;
        }
        const previo = this.mesas().find((m) => m.id === id)?.qrRaw;
        if (previo) URL.revokeObjectURL(previo);
        this.actualizar(id, {
          qrRaw: raw,
          qrSafe: this.sanitizer.bypassSecurityTrustUrl(raw),
        });
      },
      error: (e) => this.actualizar(id, { qrError: mensajeDeError(e) }),
    });
  }

  private actualizar(id: number, cambios: Partial<MesaQr>) {
    this.mesas.update((lista) =>
      lista.map((m) => (m.id === id ? { ...m, ...cambios } : m)),
    );
  }

  // Imprime solo los QR, en un documento aparte: no depende del resto de la página.
  imprimir() {
    if (!this.esNavegador) return;
    const listas = this.mesas().filter((m) => m.qrRaw);
    if (!listas.length) return;

    const tarjetas = listas
      .map(
        (m) => `
        <section>
          <h1>Mesa ${m.numero}</h1>
          <img src="${m.qrRaw}" alt="QR mesa ${m.numero}">
          <p>Escanea para ver la carta y pedir</p>
        </section>`,
      )
      .join('');

    const html = `<!doctype html><html><head><meta charset="utf-8">
      <title>QR de las mesas</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; }
        .hoja { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 16px; }
        section { border: 2px dashed #999; border-radius: 12px; padding: 16px;
                  text-align: center; break-inside: avoid; }
        h1 { font-size: 40px; margin: 0 0 8px; }
        img { width: 100%; max-width: 280px; }
        p { margin: 8px 0 0; font-size: 16px; }
      </style></head><body><div class="hoja">${tarjetas}</div></body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    const ventana = iframe.contentWindow;
    if (!doc || !ventana) {
      iframe.remove();
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const imagenes = Array.from(doc.images).map(
      (img) =>
        new Promise<void>((resolver) => {
          if (img.complete) return resolver();
          img.onload = img.onerror = () => resolver();
        }),
    );
    Promise.all(imagenes).then(() => {
      ventana.onafterprint = () => iframe.remove();
      ventana.focus();
      ventana.print();
      setTimeout(() => iframe.remove(), 60000);
    });
  }

  private liberar() {
    this.mesas().forEach((m) => {
      if (m.qrRaw) URL.revokeObjectURL(m.qrRaw);
    });
  }

  ngOnDestroy() {
    this.destruido = true;
    this.liberar();
  }
}