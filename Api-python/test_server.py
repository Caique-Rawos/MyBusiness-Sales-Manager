import unittest

import grpc

import previsao_pb2
import previsao_pb2_grpc
from server import criar_servidor


def requisicao(*meses):
    return previsao_pb2.PreverRequest(
        vendas=[
            previsao_pb2.VendaMensal(mes=mes, valor_total=1000 + i * 100, quantidade_vendas=10 + i)
            for i, mes in enumerate(meses)
        ]
    )


class PrevisaoVendasTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.servidor, porta = criar_servidor("127.0.0.1:0")
        cls.servidor.start()
        cls.canal = grpc.insecure_channel(f"127.0.0.1:{porta}")
        cls.stub = previsao_pb2_grpc.PrevisaoVendasStub(cls.canal)

    @classmethod
    def tearDownClass(cls):
        cls.canal.close()
        cls.servidor.stop(None)

    def test_preve_os_tres_meses_seguintes_virando_o_ano(self):
        resposta = self.stub.Prever(requisicao("08-2025", "09-2025", "10-2025", "11-2025"))

        self.assertEqual([p.mes for p in resposta.previsoes], ["12-2025", "01-2026", "02-2026"])
        for previsao in resposta.previsoes:
            self.assertGreater(previsao.valor_total, 1300)
            self.assertGreaterEqual(previsao.quantidade_vendas, 13)

    def test_recusa_mes_em_formato_invalido(self):
        self.assert_argumento_invalido(requisicao("2025-08", "2025-09", "2025-10"))

    def test_recusa_historico_insuficiente(self):
        self.assert_argumento_invalido(requisicao())
        self.assert_argumento_invalido(requisicao("08-2025"))

    def assert_argumento_invalido(self, request):
        with self.assertRaises(grpc.RpcError) as contexto:
            self.stub.Prever(request)
        self.assertEqual(contexto.exception.code(), grpc.StatusCode.INVALID_ARGUMENT)


if __name__ == "__main__":
    unittest.main()
