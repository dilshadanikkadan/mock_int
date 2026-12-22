# MockInt

Local-first mock interview platform: modular Python backend + Vite/React frontend.

## Layout

- `src/mockint/` — hexagonal backend (domain → ports → services → adapters → api)
- `web/` — frontend (separate build)
- `tests/` — unit, integration, fakes
- `docs/` — architecture and ADRs

## Backend (dev)

```bash
python -m venv .venv && source .venv/bin/activate
make install
make dev
```

API: `http://localhost:8000` · OpenAPI: `/docs`  
REST is under `/api/*` (matches `web` Vite proxy). WebSocket: `/ws`.

## Frontend (dev)

```bash
cd web && npm install && npm run dev
```

## Quality

```bash
make lint
make test
```