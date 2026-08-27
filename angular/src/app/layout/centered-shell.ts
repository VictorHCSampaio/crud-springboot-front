import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/**
 * Rota-pai das telas de painel (admin e páginas institucionais), responsável
 * apenas pela centralização que antes vinha da regra `body:not(...)` do CSS.
 */
@Component({
  selector: 'app-centered-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet],
  template: `<div class="page-centered"><router-outlet /></div>`,
})
export class CenteredShell {}
