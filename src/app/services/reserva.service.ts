import { Injectable } from '@angular/core';

import { Reserva } from '../models/reserva.model';

@Injectable({ providedIn: 'root' })
export class ReservaService {

  private readonly chave = 'petstay.reservas';

  listar(): Reserva[] {
    return JSON.parse(localStorage.getItem(this.chave) ?? '[]');
  }

  cadastrar(reserva: Reserva): void {
    const reservas = this.listar();
    reserva.codReserva = Math.max(0, ...reservas.map(r => r.codReserva)) + 1;
    this.gravar([...reservas, reserva]);
  }

  alterar(reserva: Reserva): void {
    this.gravar(this.listar().map(r => r.codReserva === reserva.codReserva ? reserva : r));
  }

  deletarPorPet(codPet: number): void {
    this.gravar(this.listar().filter(r => r.codPet !== codPet));
  }

  private gravar(reservas: Reserva[]): void {
    localStorage.setItem(this.chave, JSON.stringify(reservas));
  }
}
