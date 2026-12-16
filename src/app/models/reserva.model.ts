export type StatusReserva = 'AGENDADA' | 'CANCELADA';

export interface Reserva {
  codReserva: number;
  codPet: number;
  dtCadastro: string;
  dtEntrada: string;
  dtSaida: string;
  stBanho: boolean;
  stReserva: StatusReserva;
  nuDiarias: number;
  vlDiaria: number;
  vlTotal: number;
  vlMulta: number | null;
}
