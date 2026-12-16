import { Component, OnInit } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ConfirmationService } from 'primeng/api';

import { Pet } from '../../models/pet.model';
import { PetService } from '../../services/pet.service';
import { ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-pets',
  templateUrl: './pets.component.html'
})
export class PetsComponent implements OnInit {

  pets: Pet[] = [];
  petEdicao: Pet | null = null;

  constructor(
    private petService: PetService,
    private reservaService: ReservaService,
    private toastr: ToastrService,
    private confirmationService: ConfirmationService
  ) { }

  ngOnInit(): void {
    this.listar();
  }

  listar(): void {
    this.pets = this.petService.listar().sort((a, b) => a.nomPet.localeCompare(b.nomPet));
  }

  descricaoEspecie(pet: Pet): string {
    return pet.txEspecie === 'CAO' ? `Cão porte ${pet.txPorte}` : 'Gato';
  }

  editar(pet: Pet): void {
    this.petEdicao = { ...pet };
  }

  aoSalvar(): void {
    this.petEdicao = null;
    this.listar();
  }

  excluir(event: Event, pet: Pet): void {
    const possuiReservaAgendada = this.reservaService.listar()
      .some(r => r.codPet === pet.codPet && r.stReserva === 'AGENDADA');
    if (possuiReservaAgendada) {
      this.toastr.error(`O pet ${pet.nomPet} possui reserva agendada e não pode ser excluído.`, 'Erro');
      return;
    }

    this.confirmationService.confirm({
      target: event.target as EventTarget,
      message: `Excluir o pet ${pet.nomPet}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.reservaService.deletarPorPet(pet.codPet);
        this.petService.deletar(pet.codPet);
        if (this.petEdicao?.codPet === pet.codPet) {
          this.petEdicao = null;
        }
        this.toastr.success('Pet excluído com sucesso.', 'Sucesso');
        this.listar();
      }
    });
  }
}
