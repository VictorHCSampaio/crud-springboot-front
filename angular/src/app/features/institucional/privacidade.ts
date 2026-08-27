import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PanelShell } from '../../layout/panel-shell';

@Component({
  selector: 'app-privacidade',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelShell, RouterLink],
  templateUrl: './privacidade.html',
})
export class Privacidade {}
