# PetStay

Sistema de reservas de hospedagem para cães e gatos, somente front-end (Angular 17 + PrimeNG + ngx-toastr). Os dados ficam no `localStorage` do navegador.

## Rodar

```bash
npm install
npm start
```

Acesse `http://localhost:4200`.

## Estrutura

```
src/app/
  models/      interfaces Pet e Reserva
  services/    leitura e gravação no localStorage
  utils/       validadores próprios (ValidatorFn)
  shared/      componente de mensagem de erro de campo
  pages/
    pets/      tela de pets (lista) + pet-formulario (cadastrar/editar)
    reservas/  tela de reservas (lista, filtro, cancelamento) + reserva-formulario (cadastrar/editar)
```
