import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

import { Especie, Pet, Porte } from '../../../models/pet.model';
import { PetService } from '../../../services/pet.service';
import { textoObrigatorioValidator } from '../../../utils/validators';

@Component({
  selector: 'app-pet-formulario',
  templateUrl: './pet-formulario.component.html'
})
export class PetFormularioComponent implements OnChanges {

  @Input() pet: Pet | null = null;
  @Output() salvo = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();

  readonly especies = [
    { label: 'Cão', value: 'CAO' },
    { label: 'Gato', value: 'GATO' }
  ];
  readonly portes = [
    { label: 'P (pequeno)', value: 'P' },
    { label: 'M (médio)', value: 'M' },
    { label: 'G (grande)', value: 'G' }
  ];

  formulario = new FormGroup({
    nomPet: new FormControl('', { nonNullable: true, validators: [textoObrigatorioValidator, Validators.minLength(2), Validators.maxLength(60)] }),
    txEspecie: new FormControl<Especie | null>(null, Validators.required),
    txPorte: new FormControl<Porte | null>(null),
    dtValidadeVacina: new FormControl('', { nonNullable: true, validators: Validators.required }),
    nomTutor: new FormControl('', { nonNullable: true, validators: [textoObrigatorioValidator, Validators.minLength(3), Validators.maxLength(100)] }),
    txTelefoneTutor: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/)] })
  });

  constructor(private petService: PetService, private toastr: ToastrService) {
    this.formulario.controls.txEspecie.valueChanges.subscribe(especie => this.atualizarPorte(especie));
  }

  get ehCao(): boolean {
    return this.formulario.controls.txEspecie.value === 'CAO';
  }

  ngOnChanges(): void {
    this.formulario.reset();
    if (this.pet) {
      this.formulario.patchValue(this.pet);
    }
  }

  salvar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.toastr.error('Verifique os campos marcados.', 'Erro');
      return;
    }

    const dados = this.formulario.getRawValue();
    const pet = {
      ...dados,
      codPet: this.pet?.codPet ?? 0,
      nomPet: dados.nomPet.trim(),
      nomTutor: dados.nomTutor.trim()
    } as Pet;

    if (this.pet) {
      this.petService.alterar(pet);
      this.toastr.success('Pet alterado com sucesso.', 'Sucesso');
    } else {
      this.petService.cadastrar(pet);
      this.toastr.success('Pet cadastrado com sucesso.', 'Sucesso');
    }
    this.formulario.reset();
    this.salvo.emit();
  }

  private atualizarPorte(especie: Especie | null): void {
    const porte = this.formulario.controls.txPorte;
    if (especie === 'CAO') {
      porte.setValidators(Validators.required);
    } else {
      porte.clearValidators();
      porte.setValue(null);
    }
    porte.updateValueAndValidity();
  }
}
