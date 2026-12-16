import { CurrencyPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';

import { Pet } from '../../models/pet.model';
import { Reserva, StatusReserva } from '../../models/reserva.model';
import { PetService } from '../../services/pet.service';
import { ReservaService } from '../../services/reserva.service';

const HORAS_SEM_MULTA = 48;
const HORARIO_ENTRADA = 'T12:00:00';
const MILISSEGUNDOS_POR_HORA = 3_600_000;

@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.component.html'
})
export class ReservasComponent implements OnInit {

  reservas: Reserva[] = [];
  pets: Pet[] = [];
  reservaEdicao: Reserva | null = null;

  readonly opcoesStatus = [
    { label: 'Todas', value: '' },
    { label: 'Agendadas', value: 'AGENDADA' },
    { label: 'Canceladas', value: 'CANCELADA' }
  ];
  filtroStatus = new FormControl<StatusReserva | ''>('', { nonNullable: true });

  constructor(
    private reservaService: ReservaService,
    private petService: PetService,
    private toastr: ToastrService,
    private confirmationService: ConfirmationService,
    private currencyPipe: CurrencyPipe
  ) { }

  get reservasFiltradas(): Reserva[] {
    const status = this.filtroStatus.value;
    return status ? this.reservas.filter(r => r.stReserva === status) : this.reservas;
  }

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    this.pets = this.petService.listar();
    this.reservas = this.reservaService.listar().sort((a, b) => a.dtEntrada.localeCompare(b.dtEntrada));
  }

  nomePet(codPet: number): string {
    return this.pets.find(p => p.codPet === codPet)?.nomPet ?? '';
  }

  editar(reserva: Reserva): void {
    if (reserva.stReserva !== 'AGENDADA') {
      this.toastr.error('Só reservas agendadas podem ser editadas.', 'Erro');
      return;
    }
    this.reservaEdicao = { ...reserva };
  }

  aoSalvar(): void {
    this.reservaEdicao = null;
    this.listar();
  }

  cancelar(event: Event, reserva: Reserva): void {
    if (reserva.stReserva !== 'AGENDADA') {
      this.toastr.error('Só reservas agendadas podem ser canceladas.', 'Erro');
      return;
    }

    const vlMulta = this.calcularMulta(reserva);
    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: vlMulta > 0
        ? `Faltam menos de ${HORAS_SEM_MULTA} horas para a entrada. Será cobrada multa de ${this.currencyPipe.transform(vlMulta)}. Cancelar a reserva?`
        : 'Cancelar a reserva? Não haverá multa.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.reservaService.alterar({ ...reserva, stReserva: 'CANCELADA', vlMulta });
        if (this.reservaEdicao?.codReserva === reserva.codReserva) {
          this.reservaEdicao = null;
        }
        this.toastr.success(`Reserva cancelada. Multa: ${this.currencyPipe.transform(vlMulta)}.`, 'Sucesso');
        this.listar();
      }
    });
  }

  private calcularMulta(reserva: Reserva): number {
    const horasAteEntrada = (new Date(reserva.dtEntrada + HORARIO_ENTRADA).getTime() - Date.now()) / MILISSEGUNDOS_POR_HORA;
    return horasAteEntrada < HORAS_SEM_MULTA ? reserva.vlDiaria : 0;
  }
}
