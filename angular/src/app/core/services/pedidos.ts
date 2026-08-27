import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Pedido } from '../models/pedido';

/** Histórico de pedidos do usuário autenticado. */
@Injectable({ providedIn: 'root' })
export class Pedidos {
  private readonly http = inject(HttpClient);

  meus(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>('/pedidos/meus');
  }
}
