---
name: feedback-mensagens-backend-i18n
description: Mensagem do backend que o usuário pode ver sai com código (traduzido no front); o resto é em inglês
metadata:
  type: feedback
---

Toda mensagem do backend que chega ao frontend e pode aparecer para o usuário é enviada com um **código** e traduzida no front (i18n: português, inglês e espanhol). Mensagens que o usuário nunca vê ficam em **inglês**.

**Why:** O sistema tem i18n no front; texto fixo em português vindo da API furaria a tradução. E com tudo que não é exibido em inglês, o backend segue um padrão só, em vez de misturar idiomas (antes havia `'Papel not found'` e `'Papel não encontrado'` lado a lado).

**How to apply:**
- Códigos ficam em `src/shared/errors/user-error.ts` (`USER_ERRORS`: código → mensagem em inglês). Lançar com `throw new BadRequestException(userError('CURRENT_PASSWORD_INCORRECT'))`; o corpo da resposta vira `{ code, message }`.
- Código novo em `USER_ERRORS` exige a tradução correspondente nos três idiomas do `../Web-React` (chave `apiErrors.<CODIGO>`).
- Mensagem que o front nunca exibe (logs, 401 tratado pelo interceptor, erros que o front troca por mensagem genérica): string simples em inglês, sem código.
- Antes de decidir, conferir no front se a mensagem é exibida (`extractErrorMessage`/`getApiErrorMessage`). Se uma tela passar a exibir uma mensagem que hoje não exibe, ela ganha código.
- Texto gerado pelo sistema e gravado num campo visível (ex.: a descrição da conta a receber criada pela venda, o nome do usuário convidado, o papel de administrador e o motivo da entrada de estoque ao criar um produto) também segue a regra: grava a tag `systemText(CODIGO)` (`i18n:CODIGO`, em `src/shared/i18n/system-text.ts`) e o front traduz por `systemTexts.<CODIGO>`.
