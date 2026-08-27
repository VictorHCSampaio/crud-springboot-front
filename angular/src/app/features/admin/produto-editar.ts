import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Estoque } from '../../core/services/estoque';
import { PanelShell } from '../../layout/panel-shell';
import { ImagemProdutoCampo } from './imagem-produto-campo';
import { criarFormularioProduto } from './produto-form';

@Component({
  selector: 'app-produto-editar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ImagemProdutoCampo, PanelShell, ReactiveFormsModule],
  templateUrl: './produto-editar.html',
})
export class ProdutoEditar implements OnInit {
  readonly id = input.required<string>();

  private readonly estoque = inject(Estoque);
  private readonly router = inject(Router);

  protected readonly form = criarFormularioProduto(inject(FormBuilder));
  protected readonly carregado = signal(false);

  /** O `id` da rota só existe depois da construção do componente. */
  ngOnInit(): void {
    this.estoque.porId(this.id()).subscribe({
      next: (produto) => {
        this.form.setValue({
          descricao: produto.descricao ?? '',
          preco: produto.preco ?? null,
          categoria: produto.categoria ?? '',
          qtd_estoque: produto.qtd_estoque ?? null,
          fornecedor: produto.fornecedor ?? '',
          tipo: produto.tipo ?? '',
          qtd_entrada: produto.qtd_entrada ?? null,
          marca: produto.marca ?? '',
          cor: produto.cor ?? '',
          imagemUrl: produto.imagemUrl ?? '',
        });
        this.carregado.set(true);
      },
    });
  }

  protected atualizar(): void {
    this.estoque.atualizar({ id: this.id(), ...this.form.getRawValue() }).subscribe({
      next: () => void this.router.navigate(['/admin']),
      error: (erro) => console.error('Error:', erro),
    });
  }

  protected cancelar(): void {
    void this.router.navigate(['/admin']);
  }
}
