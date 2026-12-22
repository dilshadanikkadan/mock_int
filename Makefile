.PHONY: dev test lint bench install

install:
	pip install -e ".[dev,stt]"

dev:
	uvicorn mockint.main:app --reload --host 0.0.0.0 --port 8000

test:
	pytest -q

lint:
	ruff check src tests
	mypy src

bench:
	python -m benchmarks.run