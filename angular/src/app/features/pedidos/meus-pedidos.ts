import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Pedido, StatusPedido } from '../../core/models/pedido';
import { Pedidos } from '../../core/services/pedidos';
import { formatBRL } from '../../core/utils/format';
import { PanelShell } from '../../layout/panel-shell';
import { StoreShell } from '../../layout/store-shell';
import { AlertMessage } from '../../shared/ui/alert-message';
import { Badge, TipoBadge } from '../../shared/ui/badge';
import { EmptyState } from '../../shared/ui/empty-state';
import { TableResponsive } from '../../shared/ui/table-responsive';

const CORES_STATUS: Record<StatusPedido, TipoBadge> = {
  PAID: 'success',
  PENDING: 'warning',
  CANCELLED: 'danger',
  FAILED: 'danger',
};

@Component({
  selector: 'app-meus-pedidos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StoreShell, PanelShell, TableResponsive, AlertMessage, EmptyState, Badge, RouterLink],
  templateUrl: './meus-pedidos.html',
})
export class MeusPedidos {
  private readonly api = inject(Pedidos);

  protected readonly pedidos = signal<Pedido[]>([]);
  protected readonly carregado = signal(false);
  protected readonly erro = signal('');
  protected readonly formatBRL = formatBRL;

  constructor() {
    this.api.meus().subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.carregado.set(true);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os pedidos.');
        this.carregado.set(true);
      },
    });
  }

  protected cor(status: StatusPedido): TipoBadge {
    return CORES_STATUS[status] ?? 'info';
  }

  protected data(iso: string | null): string {
    return iso ? new Date(iso).toLocaleString('pt-BR') : '-';
  }

  protected itens(pedido: Pedido): string {
    return (pedido.itens ?? []).map((i) => `${i.quantidade}x ${i.descricao}`).join(', ');
  }
}
