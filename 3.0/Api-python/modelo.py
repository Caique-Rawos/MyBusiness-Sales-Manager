import pandas as pd
from prophet import Prophet

MESES_PREVISTOS = 3


def _prever_coluna(historico: pd.DataFrame, coluna: str) -> pd.DataFrame:
    modelo = Prophet()
    modelo.fit(historico[["ds", coluna]].rename(columns={coluna: "y"}))

    # O primeiro período gerado ainda cai no último mês do histórico, por isso o +1.
    futuro = modelo.make_future_dataframe(periods=MESES_PREVISTOS + 1, freq="ME")
    previsao = modelo.predict(futuro)

    ultimo_mes = historico["ds"].max().to_period("M")
    return previsao[previsao["ds"].dt.to_period("M") > ultimo_mes].head(MESES_PREVISTOS)


def prever(vendas: list[dict]) -> list[dict]:
    """Recebe e devolve itens {mes: 'MM-YYYY', valor_total, quantidade_vendas}."""
    if len(vendas) < 2:
        raise ValueError("São necessários ao menos 2 meses de histórico")

    historico = pd.DataFrame(vendas)
    historico["ds"] = pd.to_datetime(historico["mes"], format="%m-%Y")

    totais = _prever_coluna(historico, "valor_total")
    quantidades = _prever_coluna(historico, "quantidade_vendas")

    return [
        {
            "mes": ds.strftime("%m-%Y"),
            "valor_total": float(total),
            "quantidade_vendas": round(quantidade),
        }
        for ds, total, quantidade in zip(totais["ds"], totais["yhat"], quantidades["yhat"])
    ]
