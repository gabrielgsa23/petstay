import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-erro-campo',
  template: '<small *ngIf="mensagem" class="p-error block mt-1">{{ mensagem }}</small>'
})
export class ErroCampoComponent {

  @Input({ required: true }) controle!: AbstractControl;
  @Input() mensagemFormato = 'Formato inválido.';

  get mensagem(): string {
    const erros = this.controle.errors;
    if (!this.controle.touched || !erros) {
      return '';
    }
    if (erros['required']) {
      return 'Campo obrigatório.';
    }
    if (erros['minlength']) {
      return `Informe no mínimo ${erros['minlength'].requiredLength} caracteres.`;
    }
    if (erros['maxlength']) {
      return `Informe no máximo ${erros['maxlength'].requiredLength} caracteres.`;
    }
    if (erros['pattern']) {
      return this.mensagemFormato;
    }
    return '';
  }
}
