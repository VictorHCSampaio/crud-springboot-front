import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ProdutoLoja } from '../models/produto';

/** Catálogo público da loja: não exige sessão. */
@Injectable({ providedIn: 'root' })
export class Catalogo {
  private readonly http = inject(HttpClient);

  listar(): Observable<ProdutoLoja[]> {
    return this.http.get<ProdutoLoja[]>('/loja/produtos');
  }

  porId(id: number | string): Observable<ProdutoLoja> {
    return this.http.get<ProdutoLoja>(`/loja/produtos/${id}`);
  }
}
