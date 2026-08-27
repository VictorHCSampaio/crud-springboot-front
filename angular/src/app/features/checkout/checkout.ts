import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../../core/services/cart';
import { Checkout as CheckoutApi } from '../../core/services/checkout';
import { formatBRL } from '../../core/utils/format';
import { PanelShell } from '../../layout/panel-shell';
import { StoreShell } from '../../layout/store-shell';
import { AlertMessage } from '../../shared/ui/alert-message';
import { EmptyState } from '../../shared/ui/empty-state';

@Component({
  selector: 'app-checkout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StoreShell, PanelShell, AlertMessage, EmptyState, RouterLink],
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly api = inject(CheckoutApi);
  private readonly router = inject(Router);
  protected readonly cart = inject(Cart);

  protected readonly erro = signal('');
  protected readonly processando = signal(false);
  protected readonly formatBRL = formatBRL;

  protected pagar(): void {
    if (this.cart.vazio()) {
      return;
    }

    this.erro.set('');
    this.processando.set(true);

    this.api.criarPreferencia(this.cart.itens()).subscribe({
      next: (preferencia) => {
        const url = preferencia.sandboxInitPoint || preferencia.initPoint;
        if (!url) {
          this.erro.set('Preferência criada, mas sem URL de pagamento.');
          this.processando.set(false);
          return;
        }

        // O carrinho só é limpo quando há para onde enviar o cliente, para não
        // perder os itens se a preferência vier incompleta.
        this.cart.limpar();
        this.irPara(url);
      },
      error: (erro: HttpErrorResponse) => {
        this.processando.set(false);

        if (erro.status === 401 || erro.status === 403) {
          void this.router.navigate(['/login'], { queryParams: { redirect: '/checkout' } });
          return;
        }

        this.erro.set(
          erro.status === 0
            ? 'Backend indisponível.'
            : erro.error || 'Não foi possível iniciar o pagamento.',
        );
      },
    });
  }

  /** Isolado do fluxo para permitir substituição em teste. */
  protected irPara(url: string): void {
    window.location.href = url;
  }
}
