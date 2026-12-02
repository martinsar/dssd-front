import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { IndicadoresDto } from '../models/indicadores.model';
import { SeleccionExportacion, VistaTablero } from '../shared/reporte-auditor';
import { crearHtmlReporteAuditor } from '../shared/reporte-auditor-impresion';

/** Imprime un documento aislado, con el mismo alcance que las exportaciones estructuradas. */
@Injectable({ providedIn: 'root' })
export class ReportePdfAuditorService {
  private readonly documento = inject(DOCUMENT);

  imprimir(data: IndicadoresDto, vista: VistaTablero, seleccion: SeleccionExportacion): Promise<void> {
    const contenido = crearHtmlReporteAuditor(data, vista, seleccion);
    const marco = this.documento.createElement('iframe');
    marco.title = 'Reporte de auditoría para imprimir';
    marco.setAttribute('aria-hidden', 'true');
    marco.setAttribute('data-reporte-auditor', '');
    marco.tabIndex = -1;
    marco.style.cssText = 'position:fixed;width:1px;height:1px;right:0;bottom:0;border:0;opacity:0;pointer-events:none';

    return new Promise((resolve, reject) => {
      const tituloAnterior = this.documento.title;
      const tituloReporte = `RescueSync-${vista}-${seleccion}-${data.desde || 'inicio'}-a-${data.hasta || 'historico'}`;
      let iniciado = false;
      const limpiar = () => {
        clearTimeout(limiteCarga);
        marco.remove();
        if (this.documento.title === tituloReporte) this.documento.title = tituloAnterior;
      };
      const fallar = (mensaje: string) => { limpiar(); reject(new Error(mensaje)); };
      const limiteCarga = setTimeout(() => fallar('No se pudo preparar el reporte de impresión. Intentá nuevamente.'), 15000);
      marco.onerror = () => fallar('No se pudo cargar el documento de impresión.');
      marco.onload = async () => {
        const documentoReporte = marco.contentDocument;
        const ventana = marco.contentWindow;
        if (iniciado || !documentoReporte?.querySelector('.documento') || !ventana) return;
        iniciado = true;
        clearTimeout(limiteCarga);
        try {
          await documentoReporte.fonts?.ready;
          this.documento.title = tituloReporte;
          ventana.addEventListener('afterprint', limpiar, { once: true });
          ventana.focus();
          ventana.print();
          resolve();
        } catch {
          fallar('No se pudo abrir la impresión del reporte.');
        }
      };
      marco.srcdoc = contenido;
      this.documento.body.appendChild(marco);
    });
  }
}
