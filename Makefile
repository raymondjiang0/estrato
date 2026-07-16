.PHONY: dev test seed gen-types clean

dev:
	@echo "Starting API on :8000 and web on :5173"
	(cd api && PYTHONPATH=src uv run uvicorn estrato.main:app --reload --port 8000) & \
	(cd web && pnpm dev) & \
	wait

test:
	cd api && uv run pytest -v
	cd web && pnpm test --run

seed:
	rm -f api/estrato.db
	cd api && PYTHONPATH=src uv run python -m estrato.seed

gen-types:
	cd web && pnpm run gen-types

clean:
	rm -f api/estrato.db
	rm -rf api/.pytest_cache api/__pycache__
	rm -rf web/node_modules web/dist
