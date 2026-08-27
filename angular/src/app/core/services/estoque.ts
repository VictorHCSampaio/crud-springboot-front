import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProdutoAdmin, ProdutoFormulario, ProdutoFormularioEdicao } from '../models/produto';

/** CRUD de produtos da área administrativa: exige ROLE_ADMIN. */
@Injectable({ providedIn: 'root' })
export class Estoque {
  private readonly http = inject(HttpClient);

  listarTodos(): Observable<ProdutoAdmin[]> {
    return this.http.get<ProdutoAdmin[]>('/produto/listall');
  }

  porId(id: number | string): Observable<ProdutoAdmin> {
    return this.http.get<ProdutoAdmin>(`/produto/list/${id}`);
  }

  adicionar(produto: ProdutoFormulario): Observable<HttpResponse<ProdutoAdmin>> {
    return this.http.post<ProdutoAdmin>('/produto/add', produto, { observe: 'response' });
  }

  atualizar(produto: ProdutoFormularioEdicao): Observable<ProdutoAdmin> {
    return this.http.put<ProdutoAdmin>('/produto/update', produto);
  }

  remover(id: number): Observable<unknown> {
    return this.http.delete(`/produto/delete/${id}`, { responseType: 'text' });
  }
}
