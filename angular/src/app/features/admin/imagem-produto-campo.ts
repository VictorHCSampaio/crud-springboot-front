import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { prepararImagemProduto } from '../../core/utils/imagem';

/**
 * Campo de foto do produto: escolhe um arquivo, mostra a prévia e devolve a
 * imagem já redimensionada como data URL.
 *
 * Não usa `formControlName` de propósito — o valor é uma data URL gerada de
 * forma assíncrona, então o componente conversa com o formulário por
 * `[(valor)]`, e cadastro e edição compartilham o mesmo comportamento.
 */
@Component({
  selector: 'app-imagem-produto-campo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="form-group imagem-campo">
      <label [for]="idCampo()">Foto do produto</label>

      <div class="imagem-preview">
        @if (valor()) {
          <img [src]="valor()" alt="Prévia da foto do produto" />
        } @else {
          <i class="fas fa-image"></i>
        }
      </div>

      <input
        #arquivo
        type="file"
        [id]="idCampo()"
        accept="image/*"
        [disabled]="processando()"
        (change)="selecionar($event)"
      />

      @if (valor()) {
        <button type="button" class="btn btn-secondary" (click)="remover()">
          <i class="fas fa-trash"></i> Remover foto
        </button>
      }

      <p class="imagem-ajuda" [class.imagem-erro]="erro()">
        {{ erro() || 'JPG, PNG ou WEBP. A imagem é reduzida automaticamente antes do envio.' }}
      </p>
    </div>
  `,
})
export class ImagemProdutoCampo {
  /** Data URL da foto (`''` quando não há foto). */
  readonly valor = model.required<string>();
  readonly idCampo = input('imagemUrl');

  private readonly arquivo = viewChild.required<ElementRef<HTMLInputElement>>('arquivo');

  protected readonly erro = signal('');
  protected readonly processando = signal(false);

  protected async selecionar(evento: Event): Promise<void> {
    const campo = evento.target as HTMLInputElement;
    const arquivo = campo.files?.[0];
    if (!arquivo) return;

    this.erro.set('');
    this.processando.set(true);
    try {
      this.valor.set(await prepararImagemProduto(arquivo));
    } catch (falha) {
      campo.value = '';
      this.erro.set(falha instanceof Error ? falha.message : 'Não foi possível ler a imagem.');
    } finally {
      this.processando.set(false);
    }
  }

  protected remover(): void {
    // Limpa o input para que escolher o mesmo arquivo de novo volte a disparar o change.
    this.arquivo().nativeElement.value = '';
    this.valor.set('');
    this.erro.set('');
  }
}
