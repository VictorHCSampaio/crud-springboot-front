import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Role, UsuarioAdmin } from '../../core/models/usuario';
import { AdminUsuarios } from '../../core/services/admin-usuarios';
import { PanelShell } from '../../layout/panel-shell';
import { Badge } from '../../shared/ui/badge';

/** Promoção e rebaixamento manual de usuários. */
@Component({
  selector: 'app-usuarios',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PanelShell, Badge, RouterLink],
  templateUrl: './usuarios.html',
})
export class Usuarios {
  private readonly api = inject(AdminUsuarios);

  protected readonly usuarios = signal<UsuarioAdmin[]>([]);
  protected readonly mensagem = signal('');
  protected readonly sucesso = signal(false);

  constructor() {
    this.carregar();
  }

  protected alvo(usuario: UsuarioAdmin): Role {
    return usuario.role === 'ADMIN' ? 'USER' : 'ADMIN';
  }

  protected alterarRole(usuario: UsuarioAdmin): void {
    this.mensagem.set('');
    this.sucesso.set(false);

    this.api.alterarRole(usuario.id, this.alvo(usuario)).subscribe({
      next: () => {
        this.mensagem.set('Role atualizada.');
        this.sucesso.set(true);
        this.carregar();
      },
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          erro.status === 0 ? 'Backend indisponível.' : erro.error || 'Falha ao atualizar role.',
        );
      },
    });
  }

  private carregar(): void {
    this.api.listar().subscribe({
      next: (usuarios) => this.usuarios.set(usuarios),
      error: (erro: HttpErrorResponse) => {
        this.mensagem.set(
          erro.status === 0 ? 'Backend indisponível.' : 'Não foi possível listar usuários.',
        );
      },
    });
  }
}
