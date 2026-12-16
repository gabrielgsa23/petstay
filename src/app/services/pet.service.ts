import { Injectable } from '@angular/core';

import { Pet } from '../models/pet.model';

@Injectable({ providedIn: 'root' })
export class PetService {

  private readonly chave = 'petstay.pets';

  listar(): Pet[] {
    return JSON.parse(localStorage.getItem(this.chave) ?? '[]');
  }

  cadastrar(pet: Pet): void {
    const pets = this.listar();
    pet.codPet = Math.max(0, ...pets.map(p => p.codPet)) + 1;
    this.gravar([...pets, pet]);
  }

  alterar(pet: Pet): void {
    this.gravar(this.listar().map(p => p.codPet === pet.codPet ? pet : p));
  }

  deletar(codPet: number): void {
    this.gravar(this.listar().filter(p => p.codPet !== codPet));
  }

  private gravar(pets: Pet[]): void {
    localStorage.setItem(this.chave, JSON.stringify(pets));
  }
}
