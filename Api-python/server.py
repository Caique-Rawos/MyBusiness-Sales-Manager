import logging
import os
import signal
from concurrent import futures

import grpc

import previsao_pb2
import previsao_pb2_grpc
from modelo import prever

logger = logging.getLogger(__name__)


class PrevisaoVendas(previsao_pb2_grpc.PrevisaoVendasServicer):
    def Prever(self, request, context):
        vendas = [
            {
                "mes": venda.mes,
                "valor_total": venda.valor_total,
                "quantidade_vendas": venda.quantidade_vendas,
            }
            for venda in request.vendas
        ]

        try:
            previsoes = prever(vendas)
        except ValueError as error:
            logger.warning("Requisição inválida: %s", error)
            context.abort(grpc.StatusCode.INVALID_ARGUMENT, str(error))

        return previsao_pb2.PreverResponse(
            previsoes=[previsao_pb2.VendaMensal(**previsao) for previsao in previsoes]
        )


def criar_servidor(endereco: str) -> tuple[grpc.Server, int]:
    servidor = grpc.server(futures.ThreadPoolExecutor(max_workers=4))
    previsao_pb2_grpc.add_PrevisaoVendasServicer_to_server(PrevisaoVendas(), servidor)
    porta = servidor.add_insecure_port(endereco)
    return servidor, porta


def main() -> None:
    logging.basicConfig(level=logging.INFO)
    servidor, porta = criar_servidor(f"[::]:{os.getenv('GRPC_PORT', '50051')}")
    signal.signal(signal.SIGTERM, lambda *_: servidor.stop(grace=10))
    servidor.start()
    logger.info("Servidor gRPC ouvindo na porta %s", porta)
    servidor.wait_for_termination()


if __name__ == "__main__":
    main()
