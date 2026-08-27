import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PanelShell } from '../layout/panel-shell';

@Component({
  selector: 'app-nao-encontrada',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelShell, RouterLink],
  template: `
    <app-panel-shell titulo="Página não encontrada" icone="fa-triangle-exclamation">
      <a acoes routerLink="/loja" class="btn btn-primary">
        <i class="fas fa-store"></i> Ir para a loja
      </a>
      <p class="store-empty">O endereço acessado não existe ou foi movido.</p>
    </app-panel-shell>
  `,
})
export class NaoEncontrada {}
