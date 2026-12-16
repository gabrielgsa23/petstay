export type Especie = 'CAO' | 'GATO';

export type Porte = 'P' | 'M' | 'G';

export interface Pet {
  codPet: number;
  nomPet: string;
  txEspecie: Especie;
  txPorte: Porte | null;
  dtValidadeVacina: string;
  nomTutor: string;
  txTelefoneTutor: string;
}
