# Previsão de Vendas (gRPC)

Serviço Python que prevê as vendas dos 3 meses seguintes com Prophet. É chamado só pela `../Api`, no endereço de `PREVISAO_GRPC_URL`.

O contrato está em `proto/previsao.proto`. Ao alterá-lo, copie para `../Api/src/modules/venda/infra/grpc/previsao.proto`.

## Rodar

```bash
docker build -t mybusiness-previsao .
docker run --rm -p 50051:50051 mybusiness-previsao
```

A porta pode ser trocada com `GRPC_PORT`.

## Testar

```bash
docker run --rm mybusiness-previsao python -m unittest -v
```

## Produção

A conexão não tem TLS nem autenticação: publique só na rede interna, sem domínio público.
