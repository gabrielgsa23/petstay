import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { DropdownModule } from 'primeng/dropdown';
import { FieldsetModule } from 'primeng/fieldset';
import { InputTextModule } from 'primeng/inputtext';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { ErroCampoComponent } from '../shared/erro-campo/erro-campo.component';
import { PetFormularioComponent } from './pets/pet-formulario/pet-formulario.component';
import { PetsComponent } from './pets/pets.component';
import { ReservaFormularioComponent } from './reservas/reserva-formulario/reserva-formulario.component';
import { ReservasComponent } from './reservas/reservas.component';

@NgModule({
  declarations: [
    ErroCampoComponent,
    PetsComponent,
    PetFormularioComponent,
    ReservasComponent,
    ReservaFormularioComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    CheckboxModule,
    ConfirmPopupModule,
    DropdownModule,
    FieldsetModule,
    InputTextModule,
    SelectButtonModule,
    TableModule,
    TagModule
  ],
  providers: [
    ConfirmationService,
    CurrencyPipe,
    DatePipe
  ]
})
export class PagesModule { }
