import { CurrencyPipe, DatePipe, formatDate } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { Pet, Porte } from '../../../models/pet.model';
import { Reserva } from '../../../models/reserva.model';
import { PetService } from '../../../services/pet.service';
import { ReservaService } from '../../../services/reserva.service';
import { saidaDepoisEntradaValidator } from '../../../utils/validators';

const VALOR_DIARIA_CAO: Record<Porte, number> = { P: 60, M: 80, G: 100 };
const VALOR_DIARIA_GATO = 50;
const VALOR_BANHO = 40;
const MAXIMO_DIARIAS = 30;
const DIARIAS_PARA_DESCONTO = 7;
const PERCENTUAL_DESCONTO = 10;
const MILISSEGUNDOS_POR_DIA = 86_400_000;

@Component({
  selector: 'app-reserva-formulario',
  templateUrl: './reserva-formulario.component.html'
})
export class ReservaFormularioComponent implements OnInit, OnChanges {

  @Input() reserva: Reserva | null = null;
  @Output() salvo = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  readonly valorBanho = VALOR_BANHO;
  pets: Pet[] = [];

  formulario = new FormGroup({
    codPet: new FormControl<number | null>(null, Validators.required),
    dtEntrada: new FormControl('', { nonNullable: true, validators: Validators.required }),
    dtSaida: new FormControl('', { nonNullable: true, validators: Validators.required }),
    stBanho: new FormControl(false, { nonNullable: true })
  }, { validators: saidaDepoisEntradaValidator });

  constructor(
    private petService: PetService,
    private reservaService: ReservaService,
    private toastr: ToastrService,
    private datePipe: DatePipe,
    private currencyPipe: CurrencyPipe
  ) { }

  get saidaAntesEntrada(): boolean {
    return this.formulario.hasError('saidaAntesEntrada') && this.formulario.controls.dtSaida.touched;
  }

  ngOnInit(): void {
    this.pets = this.petService.listar().sort((a, b) => a.nomPet.localeCompare(b.nomPet));
  }

  ngOnChanges(): void {
    this.formulario.reset();
    if (this.reserva) {
      this.formulario.patchValue(this.reserva);
    }
  }

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      const mensagem = this.formulario.hasError('saidaAntesEntrada')
        ? 'A data de saída deve ser posterior à data de entrada.'
        : 'Verifique os campos marcados.';
      this.toastr.error(mensagem, 'Erro');
      return;
    }

    const { codPet, dtEntrada, dtSaida, stBanho } = this.formulario.getRawValue();
    const pet = this.pets.find(p => p.codPet === codPet);
    if (!pet) {
      this.toastr.error('Pet não encontrado.', 'Erro');
      return;
    }

    const dtCadastro = this.reserva?.dtCadastro ?? formatDate(new Date(), 'yyyy-MM-dd', 'pt-BR');
    const nuDiarias = this.calcularDiarias(dtEntrada, dtSaida);
    const erro = this.validarRegras(pet, dtCadastro, dtEntrada, dtSaida, nuDiarias);
    if (erro) {
      this.toastr.error(erro, 'Erro');
      return;
    }

    const vlDiaria = this.valorDiaria(pet);
    const reserva: Reserva = {
      codReserva: this.reserva?.codReserva ?? 0,
      codPet: pet.codPet,
      dtCadastro,
      dtEntrada,
      dtSaida,
      stBanho,
      stReserva: 'AGENDADA',
      nuDiarias,
      vlDiaria,
      vlTotal: this.calcularValorTotal(vlDiaria, nuDiarias, stBanho),
      vlMulta: null
    };

    if (this.reserva) {
      this.reservaService.alterar(reserva);
      this.toastr.success(`Reserva alterada. Novo valor: ${this.currencyPipe.transform(reserva.vlTotal)}.`, 'Sucesso');
    } else {
      this.reservaService.cadastrar(reserva);
      this.toastr.success(`Reserva cadastrada. Valor: ${this.currencyPipe.transform(reserva.vlTotal)}.`, 'Sucesso');
    }
    this.formulario.reset();
    this.salvo.emit();
  }

  private validarRegras(pet: Pet, dtCadastro: string, dtEntrada: string, dtSaida: string, nuDiarias: number): string | null {
    if (dtEntrada < dtCadastro) {
      return `A entrada não pode ser anterior à data de cadastro da reserva (${this.datePipe.transform(dtCadastro, 'dd/MM/yyyy')}).`;
    }
    if (nuDiarias > MAXIMO_DIARIAS) {
      return `A estadia pode ter no máximo ${MAXIMO_DIARIAS} diárias (informado: ${nuDiarias}).`;
    }
    if (pet.dtValidadeVacina < dtSaida) {
      return `A vacina do pet ${pet.nomPet} vence em ${this.datePipe.transform(pet.dtValidadeVacina, 'dd/MM/yyyy')}, `
        + `antes da saída em ${this.datePipe.transform(dtSaida, 'dd/MM/yyyy')}.`;
    }

    const conflito = this.reservaService.listar().find(r =>
      r.codPet === pet.codPet
      && r.stReserva === 'AGENDADA'
      && r.codReserva !== this.reserva?.codReserva
      && r.dtEntrada < dtSaida
      && dtEntrada < r.dtSaida
    );
    if (conflito) {
      return `O pet ${pet.nomPet} já possui reserva agendada entre ${this.datePipe.transform(conflito.dtEntrada, 'dd/MM/yyyy')} `
        + `e ${this.datePipe.transform(conflito.dtSaida, 'dd/MM/yyyy')}.`;
    }
    return null;
  }

  private calcularDiarias(dtEntrada: string, dtSaida: string): number {
    return (new Date(dtSaida).getTime() - new Date(dtEntrada).getTime()) / MILISSEGUNDOS_POR_DIA;
  }

  private valorDiaria(pet: Pet): number {
    if (pet.txEspecie === 'CAO' && pet.txPorte) {
      return VALOR_DIARIA_CAO[pet.txPorte];
    }
    return VALOR_DIARIA_GATO;
  }

  private calcularValorTotal(vlDiaria: number, nuDiarias: number, stBanho: boolean): number {
    let vlDiarias = vlDiaria * nuDiarias;
    if (nuDiarias >= DIARIAS_PARA_DESCONTO) {
      vlDiarias -= vlDiarias * PERCENTUAL_DESCONTO / 100;
    }
    const vlTotal = vlDiarias + (stBanho ? VALOR_BANHO : 0);
    return Math.round(vlTotal * 100) / 100;
  }
}
