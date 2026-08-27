import { FormBuilder, Validators } from '@angular/forms';

/**
 * Campos do formulário de produto, compartilhados por cadastro e edição.
 *
 * Só a construção do formulário é reaproveitada: os dois templates seguem
 * separados porque diferem em rótulos e placeholders no layout atual.
 *
 * Os campos numéricos são `number | null` porque é isso que os
 * `input[type=number]` produzem — `null` quando o campo está em branco.
 */
export function criarFormularioProduto(fb: FormBuilder) {
  return fb.group({
    descricao: fb.nonNullable.control('', Validators.required),
    preco: fb.control<number | null>(null, Validators.required),
    categoria: fb.nonNullable.control(''),
    qtd_estoque: fb.control<number | null>(null),
    fornecedor: fb.nonNullable.control(''),
    tipo: fb.nonNullable.control(''),
    qtd_entrada: fb.control<number | null>(null),
    marca: fb.nonNullable.control(''),
    cor: fb.nonNullable.control(''),
    imagemUrl: fb.nonNullable.control(''),
  });
}
