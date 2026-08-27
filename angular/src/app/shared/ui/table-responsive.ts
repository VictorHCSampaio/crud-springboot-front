import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Envelope de rolagem horizontal para tabelas.
 * As tabelas continuam sendo HTML explícito em cada tela — só o wrapper é
 * compartilhado, o que evita uma abstração de grid genérica.
 */
@Component({
  selector: 'app-table-responsive',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="table-responsive"><ng-content /></div>`,
})
export class TableResponsive {}
