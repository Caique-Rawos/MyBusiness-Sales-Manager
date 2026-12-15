# syntax=docker/dockerfile:1

FROM python:3.12-slim
WORKDIR /app

ENV PYTHONUNBUFFERED=1

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
RUN python -m grpc_tools.protoc -I proto --python_out=. --grpc_python_out=. proto/previsao.proto

RUN useradd --create-home app
USER app

EXPOSE 50051

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD python -c "import grpc, os; grpc.channel_ready_future(grpc.insecure_channel('localhost:' + os.getenv('GRPC_PORT', '50051'))).result(timeout=5)"

CMD ["python", "server.py"]
