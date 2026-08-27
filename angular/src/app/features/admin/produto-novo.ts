import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Estoque } from '../../core/services/estoque';
import { PanelShell } from '../../layout/panel-shell';
import { ImagemProdutoCampo } from './imagem-produto-campo';
import { criarFormularioProduto } from './produto-form';

@Component({
  selector: 'app-produto-novo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ImagemProdutoCampo, PanelShell, ReactiveFormsModule, RouterLink],
  templateUrl: './produto-novo.html',
})
export class ProdutoNovo {
  private readonly estoque = inject(Estoque);
  private readonly router = inject(Router);

  protected readonly form = criarFormularioProduto(inject(FormBuilder));

  protected salvar(): void {
    this.estoque.adicionar(this.form.getRawValue()).subscribe({
      next: (resposta) => {
        if (resposta.status !== 201) {
          window.alert('Erro ao cadastrar');
          return;
        }

        this.form.reset();
        window.alert('Cadastrado com sucesso');
        void this.router.navigate(['/admin']);
      },
      error: () => window.alert('Erro ao cadastrar'),
    });
  }
}
