import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Role, UsuarioAdmin } from '../models/usuario';

/** Gestão manual de usuários: promover/rebaixar ROLE. Exige ROLE_ADMIN. */
@Injectable({ providedIn: 'root' })
export class AdminUsuarios {
  private readonly http = inject(HttpClient);

  listar(): Observable<UsuarioAdmin[]> {
    return this.http.get<UsuarioAdmin[]>('/admin/users');
  }

  alterarRole(id: number, role: Role): Observable<unknown> {
    return this.http.put(`/admin/users/${id}/role`, { role }, { responseType: 'text' });
  }
}
