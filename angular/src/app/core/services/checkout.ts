import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ItemCarrinho } from '../models/carrinho';
import { PreferenciaPagamento } from '../models/pedido';

/** Criação da preferência de pagamento no Mercado Pago. */
@Injectable({ providedIn: 'root' })
export class Checkout {
  private readonly http = inject(HttpClient);

  criarPreferencia(itens: readonly ItemCarrinho[]): Observable<PreferenciaPagamento> {
    const payload = {
      itens: itens.map((item) => ({ produtoId: item.produtoId, quantidade: item.quantidade })),
    };
    return this.http.post<PreferenciaPagamento>('/checkout/criar', payload);
  }
}
