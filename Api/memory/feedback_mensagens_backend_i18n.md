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
- Dados criados pelo sistema que o usuário edita (papel "Administrador", "Loja de Demonstração") são dados, não mensagens: não entram nessa regra.
