import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProdutoLoja } from '../../core/models/produto';
import { formatBRL, textoParcelamento } from '../../core/utils/format';

/** Cartão de produto da vitrine. */
@Component({
  selector: 'app-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly produto = input.required<ProdutoLoja>();
  readonly adicionar = output<ProdutoLoja>();

  protected readonly favorito = signal(false);

  protected readonly emEstoque = computed(() => (this.produto().qtdEstoque ?? 0) > 0);
  protected readonly marca = computed(() => this.produto().marca || 'Produto');
  protected readonly titulo = computed(() => this.produto().descricao || 'Produto');
  protected readonly preco = computed(() => formatBRL(this.produto().preco));
  protected readonly parcelamento = computed(() => textoParcelamento(this.produto().preco));

  /** Inicial usada como imagem provisória enquanto não há foto do produto. */
  protected readonly inicial = computed(() => {
    const p = this.produto();
    return (p.marca || p.descricao || '?').trim().charAt(0).toUpperCase();
  });
}
