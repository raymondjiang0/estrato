FROM python:3.12-slim
RUN pip install --no-cache-dir uv
WORKDIR /app
COPY pyproject.toml ./
COPY src ./src
RUN uv sync --no-dev
ENV PYTHONPATH=src
EXPOSE 8000
CMD ["uv", "run", "uvicorn", "estrato.main:app", "--host", "0.0.0.0", "--port", "8000"]
