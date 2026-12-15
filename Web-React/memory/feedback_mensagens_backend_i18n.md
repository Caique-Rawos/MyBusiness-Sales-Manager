---
name: feedback-mensagens-backend-i18n
description: Erro da API exibido ao usuário é traduzido pelo código (apiErrors.<CODIGO>), nunca pela mensagem
metadata:
  type: feedback
---

Toda mensagem do backend que pode aparecer para o usuário chega com um **código** (`{ code, message }`) e é traduzida no front pelos arquivos de i18n (português, inglês e espanhol). O `message` vem sempre em inglês e serve só de fallback/log; nunca exibir o `message` cru.

**Why:** O sistema tem i18n; exibir o texto da API furaria a tradução. O backend segue o padrão: mensagem visível ao usuário tem código, o resto é em inglês.

**How to apply:**
- Lista de códigos: `../Api/src/shared/errors/user-error.ts` (`USER_ERRORS`). Cada código precisa de tradução em `apiErrors.<CODIGO>` nos três idiomas.
- Ao exibir erro da API, traduzir pelo código; sem código conhecido, usar a mensagem genérica da própria tela (a mesma usada hoje como fallback).
- Se uma tela passar a exibir uma mensagem da API que hoje não exibe (ex.: os 409 de exclusão com vínculo), pedir o código correspondente no backend antes.
- Texto gerado pelo sistema e gravado num campo visível vem como tag `i18n:CODIGO` (ex.: `i18n:SALE_ENTRY`); exibir com `traduzirTextoSistema` e, ao editar sem alterar, devolver a tag.
