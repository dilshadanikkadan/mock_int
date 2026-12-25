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

### Skills & sessions

- `GET /api/skills` — list skills and levels from `src/mockint/content/skills/`.
- `POST /api/sessions` — `{ interviewType: "skill", skillId, level, durationMinutes }` loads the tree into **RAM**. Returns **201** on create, **200** when reusing an existing `setup` session with the same interview type, skill, and level (`reusedExisting: true`). Job interviews return **501** before any reuse logic.

## Frontend (dev)

```bash
cd web && npm install && npm run dev
```

## Quality

```bash
make lint
make test
```