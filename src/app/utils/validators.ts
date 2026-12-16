import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const textoObrigatorioValidator: ValidatorFn = (controle: AbstractControl): ValidationErrors | null => {
  return controle.value?.trim() ? null : { required: true };
};

export const saidaDepoisEntradaValidator: ValidatorFn = (formulario: AbstractControl): ValidationErrors | null => {
  const dtEntrada = formulario.get('dtEntrada')?.value;
  const dtSaida = formulario.get('dtSaida')?.value;
  return dtEntrada && dtSaida && dtSaida <= dtEntrada ? { saidaAntesEntrada: true } : null;
};
