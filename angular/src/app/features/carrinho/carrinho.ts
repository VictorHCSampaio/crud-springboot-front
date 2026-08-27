import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../core/services/auth';
import { Cart } from '../../core/services/cart';
import { formatBRL } from '../../core/utils/format';
import { PanelShell } from '../../layout/panel-shell';
import { StoreShell } from '../../layout/store-shell';
import { EmptyState } from '../../shared/ui/empty-state';
import { TableResponsive } from '../../shared/ui/table-responsive';

@Component({
  selector: 'app-carrinho',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StoreShell, PanelShell, TableResponsive, EmptyState, RouterLink],
  templateUrl: './carrinho.html',
})
export class Carrinho {
  private readonly router = inject(Router);
  private readonly auth = inject(Auth);
  protected readonly cart = inject(Cart);

  protected readonly formatBRL = formatBRL;

  /**
   * Corrige o campo além de atualizar o carrinho: quando o valor digitado é
   * normalizado para o mesmo número já armazenado, o binding não muda e o
   * input continuaria exibindo o valor inválido.
   */
  protected alterarQuantidade(produtoId: number, campo: HTMLInputElement): void {
    const quantidade = Math.max(Number(campo.value) || 1, 1);
    this.cart.atualizarQuantidade(produtoId, quantidade);
    campo.value = String(quantidade);
  }

  /** O checkout exige sessão completa; sem ela, manda logar e volta para cá. */
  protected finalizar(): void {
    if (!this.auth.fullAuth()) {
      void this.router.navigate(['/login'], { queryParams: { redirect: '/checkout' } });
      return;
    }

    void this.router.navigate(['/checkout']);
  }
}
