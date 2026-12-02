import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import {
  ActividadUsuariosBonitaDto,
  EstadosCasosBonitaDto,
} from '../../../models/indicadores.model';

@Component({
  selector: 'app-bonita-metricas',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bonita-metricas.html',
  styleUrl: './bonita-metricas.scss',
})
export class BonitaMetricasComponent {
  readonly estadosCasos = input.required<EstadosCasosBonitaDto>();
  readonly actividadUsuarios = input.required<ActividadUsuariosBonitaDto>();

  readonly ringCircumference = 2 * Math.PI * 38;

  ringOffset(porcentaje: number | null | undefined): number {
    const pct = Math.max(0, Math.min(100, porcentaje ?? 0));
    return this.ringCircumference * (1 - pct / 100);
  }

  formatearHoras(horas: number | null | undefined): string {
    if (horas === null || horas === undefined || Number.isNaN(horas)) {
      return '—';
    }
    if (horas === 0) {
      return '0 h';
    }
    if (horas < 1) {
      return `${Math.round(horas * 60)} min`;
    }
    if (horas >= 48) {
      return `${(horas / 24).toFixed(1)} d (${horas.toFixed(1)} h)`;
    }
    return `${horas.toFixed(2)} h`;
  }

  porcentajeBarra(valor: number, maximo: number): number {
    if (!maximo || maximo <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, Math.round((valor / maximo) * 1000) / 10));
  }

  maxTareasUsuario(): number {
    const lista = this.actividadUsuarios().usuarios ?? [];
    return Math.max(0, ...lista.map((u) => u.tareasCompletadas));
  }

  claseFuente(fuente: string | null | undefined): string {
    if (!fuente) {
      return 'source-bonita';
    }
    if (fuente.includes('+')) {
      return 'source-combinada';
    }
    return fuente === 'DSSD_DB' ? 'source-dssd' : 'source-bonita';
  }

  claseEstadoActivacion(estado: string | null | undefined): string {
    const normalizado = (estado ?? '').toUpperCase();
    if (normalizado === 'ENABLED' || normalizado === 'ACTIVO') {
      return 'pill-success';
    }
    if (normalizado === 'DISABLED' || normalizado === 'INACTIVO') {
      return 'pill-muted';
    }
    return 'pill-info';
  }
}
